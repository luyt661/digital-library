package com.library.loan.service;

import com.library.loan.client.CatalogClient;
import com.library.loan.client.MemberClient;
import com.library.loan.dto.CreateLoanRequest;
import com.library.loan.dto.ReservationDto;
import com.library.loan.dto.MemberReservationDto;
import com.library.loan.dto.MemberReservationBookDto;
import com.library.loan.dto.LoanDto;
import com.library.loan.dto.TrendingBookDto;
import com.library.loan.entity.Loan;
import com.library.loan.entity.LoanItem;
import com.library.loan.entity.BookType;
import com.library.loan.entity.Status;
import com.library.loan.entity.Reservation;
import com.library.loan.entity.ReservationStatus;
import com.library.loan.mapper.LoanMapper;
import com.library.loan.repository.LoanItemRepository;
import com.library.loan.repository.LoanRepository;
import com.library.loan.repository.ReservationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
public class LoanService {
    private final LoanRepository loanRepository;
    private final LoanItemRepository loanItemRepository;
    private final ReservationRepository reservationRepository;
    private final MemberClient memberClient;
    private final CatalogClient catalogClient;
    private final LoanMapper mapper;
    private final BorrowingPolicyService borrowingPolicyService;
    private final com.library.loan.client.NotificationClient notificationClient;

    @Transactional
    public LoanDto createBorrowRequest(Integer memberId, List<Integer> bookIds, String idempotencyKey) {
        if (bookIds == null || bookIds.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Must provide at least one book");
        }
        MemberClient.MemberResponse member = memberClient.getMember(memberId);
        int maxActiveLoans = member.getMaxActiveLoans() != null ? member.getMaxActiveLoans() : borrowingPolicyService.getActivePolicyEntity().getMaxActiveLoans();
        
        long currentActiveLoans = loanItemRepository.countCurrentlyReadingByMemberId(memberId, java.util.List.of(Status.PENDING, Status.ON_LOAN));
        
        if (currentActiveLoans + bookIds.size() > maxActiveLoans) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot exceed " + maxActiveLoans + " active loans/requests");
        }

        Loan loan = Loan.builder()
                .memberId(memberId)
                .status(Status.PENDING)
                .totalItems(bookIds.size())
                .createdBy("member:" + memberId)
                .idempotencyKey(idempotencyKey)
                .items(new ArrayList<>())
                .build();

        for (Integer bookId : bookIds) {
            if (loanRepository.existsByMemberIdAndStatusAndItems_BookId(
                    memberId,
                    Status.PENDING,
                    bookId
            )) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "A borrow request for book ID " + bookId + " is already pending"
                );
            }

            List<CatalogClient.BookCopyResponse> copies = catalogClient.getAvailableCopies(bookId);
            if (copies.isEmpty()) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "No copy is currently available for book ID " + bookId + "; reserve this book instead"
                );
            }

            LoanItem item = LoanItem.builder()
                    .loan(loan)
                    .bookId(bookId)
                    .bookType(BookType.PHYSICAL) 
                    .status(Status.PENDING)
                    .renewalCount(0)
                    .build();
            loan.getItems().add(item);
        }

        try {
            Loan saved = loanRepository.save(loan);

            // Notify Member
            try {
                notificationClient.createNotification(com.library.loan.client.NotificationClient.CreateNotificationRequest.builder()
                        .memberId(memberId)
                        .type("BORROW_REQUEST_CREATED")
                        .message("Bạn đã gửi yêu cầu mượn " + bookIds.size() + " cuốn sách (Mã đơn: LN-" + saved.getLoanId() + "). Vui lòng chờ thủ thư duyệt.")
                        .deduplicationKey("CREATE-" + saved.getLoanId() + "-" + memberId)
                        .build());

                // Notify Admin (memberId = 1)
                notificationClient.createNotification(com.library.loan.client.NotificationClient.CreateNotificationRequest.builder()
                        .memberId(1)
                        .type("NEW_BORROW_REQUEST_FOR_ADMIN")
                        .message("Độc giả (Mã thẻ: " + (member.getMembershipNumber() != null ? member.getMembershipNumber() : memberId) + ") vừa gửi yêu cầu mượn " + bookIds.size() + " cuốn sách (Đơn LN-" + saved.getLoanId() + ").")
                        .deduplicationKey("ADMIN-NOTIF-" + saved.getLoanId())
                        .build());
            } catch (Exception ex) {
                log.warn("Failed to send notification on borrow request creation: {}", ex.getMessage());
            }

            return mapper.toDto(saved);
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Request was already processed");
        }
    }

    @Transactional
    public ReservationDto createReservation(Integer memberId, Integer bookId) {
        if (!catalogClient.getAvailableCopies(bookId).isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This book is available and can be borrowed directly"
            );
        }
        if (reservationRepository.existsByMemberIdAndBookIdAndStatus(
                memberId,
                bookId,
                ReservationStatus.ACTIVE
        )) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This book is already reserved by the current member"
            );
        }

        int queuePosition = Math.toIntExact(
                reservationRepository.countByBookIdAndStatus(bookId, ReservationStatus.ACTIVE) + 1
        );
        Reservation reservation = reservationRepository.save(Reservation.builder()
                .memberId(memberId)
                .bookId(bookId)
                .status(ReservationStatus.ACTIVE)
                .queuePosition(queuePosition)
                .build());
        return toReservationDto(reservation);
    }

    @Transactional(readOnly = true)

    public List<MemberReservationDto> getMemberReservations(Integer memberId) {
        List<Reservation> reservations = reservationRepository.findByMemberIdOrderByCreatedAtDesc(memberId);
        if (reservations.isEmpty()) return List.of();

        List<Integer> bookIds = reservations.stream().map(Reservation::getBookId).distinct().toList();
        Map<Integer, CatalogClient.BookBatchResponse> bookMap = new java.util.HashMap<>();
        try {
            bookMap = catalogClient.getBooksBatch(bookIds).get().stream()
                    .collect(java.util.stream.Collectors.toMap(CatalogClient.BookBatchResponse::getBookId, b -> b, (a, b) -> a));
        } catch (Exception e) {
            log.error("Failed to fetch books batch for reservations", e);
        }

        Map<Integer, CatalogClient.BookBatchResponse> finalBookMap = bookMap;

        return reservations.stream().map(r -> {
            CatalogClient.BookBatchResponse book = finalBookMap.get(r.getBookId());
            
            MemberReservationBookDto bookDto = MemberReservationBookDto.builder()
                    .bookId(r.getBookId())
                    .title(book != null ? book.getTitle() : "Unknown Title")
                    .author(book != null ? book.getAuthorName() : "Unknown Author")
                    .isbn(book != null ? book.getIsbn() : null)
                    .coverImage(book != null ? book.getCoverImage() : null)
                    .barcode(null) // Barcode is copy specific, maybe we don't have it for reservation until ready
                    .build();

            // Calculate queue position logic:
            // Find all active reservations for this book ordered by created_at. The position of this reservation in that list is the queuePosition.
            int pos = r.getQueuePosition() != null ? r.getQueuePosition() : 1;
            // Simple estimation: 2 days per person ahead
            int waitDays = pos * borrowingPolicyService.getActivePolicyEntity().getDefaultDurationDays();
            LocalDateTime estimated = LocalDateTime.now().plusDays(waitDays);
            
            // Pickup deadline logic (if ready for pickup)
            LocalDateTime pickupDeadline = null;
            if (r.getStatus() == ReservationStatus.READY_FOR_PICKUP) {
                pickupDeadline = r.getUpdatedAt().plusHours(borrowingPolicyService.getActivePolicyEntity().getReservationExpirationHours());
            }

            return MemberReservationDto.builder()
                    .reservationId(r.getReservationId())
                    .requestDate(r.getCreatedAt())
                    .status(r.getStatus().name())
                    .queuePosition(pos)
                    .estimatedAvailableDate(estimated)
                    .estimatedWaitingDays(waitDays)
                    .pickupDeadline(pickupDeadline)
                    .expired(r.getStatus() == ReservationStatus.CANCELLED || r.getStatus() == ReservationStatus.FULFILLED)
                    .books(List.of(bookDto))
                    .build();
        }).toList();
    }

    public List<ReservationDto> getReservations(Integer memberId) {
        return reservationRepository.findByMemberIdOrderByCreatedAtDesc(memberId)
               .stream()
               .map(this::toReservationDto)
               .collect(Collectors.toList());
    }

    @Transactional
    public ReservationDto cancelReservation(Integer memberId, Integer reservationId) {
        Reservation reservation = reservationRepository
                .findByReservationIdAndMemberId(reservationId, memberId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Reservation not found"
                ));
        if (reservation.getStatus() == ReservationStatus.ACTIVE) {
            reservation.setStatus(ReservationStatus.CANCELLED);
        }
        return toReservationDto(reservationRepository.save(reservation));
    }

    private ReservationDto toReservationDto(Reservation reservation) {
        return ReservationDto.builder()
                .reservationId(reservation.getReservationId())
                .bookId(reservation.getBookId())
                .status(reservation.getStatus())
                .queuePosition(reservation.getQueuePosition())
                .createdAt(reservation.getCreatedAt())
                .build();
    }

    @Transactional
    public LoanDto createLoan(CreateLoanRequest request, String idempotencyKey) {
        try {
            // Check member
            MemberClient.MemberResponse member = memberClient.getMember(request.getMemberId());
            if (member == null || !"ACTIVE".equals(member.getStatus())) {
                throw new RuntimeException("Member is not active or not found");
            }

            Loan loan = Loan.builder()
                    .memberId(request.getMemberId())
                    .status(Status.ACTIVE)
                    .totalItems(request.getBookIds().size())
                    .idempotencyKey(idempotencyKey)
                    .items(new ArrayList<>())
                    .build();

            for (Integer bookId : request.getBookIds()) {
                // Find available copy
                List<CatalogClient.BookCopyResponse> copies = catalogClient.getAvailableCopies(bookId);
                if (copies.isEmpty()) {
                    throw new RuntimeException("No available copies for book id: " + bookId);
                }
                CatalogClient.BookCopyResponse copy = copies.get(0);
                
                // Update copy status
                catalogClient.updateCopyStatus(copy.getCopyId(), "INACTIVE");

                LoanItem item = LoanItem.builder()
                        .loan(loan)
                        .bookId(bookId)
                        .copyId(copy.getCopyId())
                        .status(Status.ON_LOAN)
                        .borrowedAt(LocalDateTime.now())
                        .dueAt(LocalDateTime.now().plusDays(borrowingPolicyService.getActivePolicyEntity().getDefaultDurationDays()))
                        .renewalCount(0)
                        .build();
                loan.getItems().add(item);
            }

            return mapper.toDto(loanRepository.save(loan));
            
        } catch (DataIntegrityViolationException e) {
            throw new RuntimeException("Request with this idempotency key was already processed");
        }
    }

    @Transactional
    public LoanDto returnItem(Integer loanId, Integer itemId) {
        LoanItem item = loanItemRepository.findById(itemId)
                .filter(i -> i.getLoan().getLoanId().equals(loanId))
                .orElseThrow(() -> new RuntimeException("Item not found"));
        
        if (item.getStatus() == Status.RETURNED || item.getStatus() == Status.COMPLETED) {
            throw new RuntimeException("Item already returned");
        }
        
        item.setReturnedAt(LocalDateTime.now());
        item.setStatus(Status.COMPLETED);
        
        if (item.getCopyId() != null) {
            catalogClient.updateCopyStatus(item.getCopyId(), "ACTIVE");
        }
        
        loanItemRepository.save(item);
        
        // check if all items are completed -> set loan to completed
        Loan loan = item.getLoan();
        boolean allCompleted = loan.getItems().stream().allMatch(i -> i.getStatus() == Status.COMPLETED);
        if (allCompleted) {
            loan.setStatus(Status.COMPLETED);
            loanRepository.save(loan);
        }
        
        return mapper.toDto(loan);
    }

    @Transactional
    public LoanDto renewItem(Integer loanId, Integer itemId) {
        LoanItem item = loanItemRepository.findById(itemId)
                .filter(i -> i.getLoan().getLoanId().equals(loanId))
                .orElseThrow(() -> new RuntimeException("Item not found"));
                
        if (item.getStatus() != Status.ON_LOAN && item.getStatus() != Status.OVERDUE) {
            throw new RuntimeException("Item cannot be renewed");
        }
        
        item.setRenewalCount(item.getRenewalCount() + 1);
        item.setDueAt(item.getDueAt().plusDays(borrowingPolicyService.getActivePolicyEntity().getDefaultDurationDays())); // extend by policy default duration
        loanItemRepository.save(item);
        
        return mapper.toDto(item.getLoan());
    }

    public List<LoanDto> getLoansByMember(Integer memberId) {
        return loanRepository.findByMemberId(memberId).stream().map(mapper::toDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TrendingBookDto> getTrendingBooks(int days, int limit) {
        List<Object[]> ranking = loanItemRepository.getTrendingBooks(
                LocalDateTime.now().minusDays(days),
                EnumSet.of(Status.PENDING, Status.CANCELLED),
                PageRequest.of(0, limit)
        );

        if (ranking.isEmpty()) {
            return List.of();
        }

        List<Integer> bookIds = ranking.stream()
                .map(row -> (Integer) row[0])
                .toList();
        List<CatalogClient.BookBatchResponse> books = catalogClient.getBooksBatch(bookIds).join();
        List<CatalogClient.BookAvailabilityResponse> availability = catalogClient.getAvailability(bookIds).join();

        Map<Integer, CatalogClient.BookBatchResponse> booksById = books.stream()
                .collect(Collectors.toMap(CatalogClient.BookBatchResponse::getBookId, book -> book));
        Map<Integer, CatalogClient.BookAvailabilityResponse> availabilityById = availability.stream()
                .collect(Collectors.toMap(CatalogClient.BookAvailabilityResponse::getBookId, item -> item));

        return ranking.stream()
                .map(row -> {
                    Integer bookId = (Integer) row[0];
                    CatalogClient.BookBatchResponse book = booksById.get(bookId);
                    CatalogClient.BookAvailabilityResponse copies = availabilityById.get(bookId);

                    return new TrendingBookDto(
                            bookId,
                            book != null ? book.getTitle() : "Unknown title",
                            book != null ? book.getAuthorName() : "Unknown author",
                            book != null ? book.getCoverImage() : null,
                            (Long) row[1],
                            copies != null ? copies.getAvailableCopies() : 0L,
                            copies != null ? copies.getTotalCopies() : 0L,
                            (LocalDateTime) row[2]
                    );
                })
                .toList();
    }
    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public org.springframework.data.domain.Page<com.library.loan.dto.AdminBorrowRequestDto> getAdminBorrowRequests(String keyword, String statusStr, org.springframework.data.domain.Pageable pageable) {
        org.springframework.data.jpa.domain.Specification<com.library.loan.entity.Loan> spec = org.springframework.data.jpa.domain.Specification.where(null);
        
        if (statusStr != null && !statusStr.isEmpty()) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), com.library.loan.entity.Status.valueOf(statusStr.toUpperCase())));
        } else {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), com.library.loan.entity.Status.PENDING));
        }

        org.springframework.data.domain.Page<com.library.loan.entity.Loan> page = loanRepository.findAll(spec, pageable);
        
        java.util.List<Integer> memberIds = page.getContent().stream().map(com.library.loan.entity.Loan::getMemberId).distinct().toList();
        java.util.List<com.library.loan.client.MemberClient.MemberBatchResponse> members = memberIds.isEmpty() ? java.util.List.of() : memberClient.getMembersBatch(memberIds).join();
        java.util.Map<Integer, String> memberNameMap = members.stream().collect(java.util.stream.Collectors.toMap(com.library.loan.client.MemberClient.MemberBatchResponse::getMemberId, com.library.loan.client.MemberClient.MemberBatchResponse::getFullName));
        
        java.util.List<Integer> bookIds = page.getContent().stream().flatMap(l -> l.getItems().stream()).map(com.library.loan.entity.LoanItem::getBookId).distinct().toList();
        java.util.List<com.library.loan.client.CatalogClient.BookBatchResponse> books = bookIds.isEmpty() ? java.util.List.of() : catalogClient.getBooksBatch(bookIds).join();
        java.util.Map<Integer, String> bookTitleMap = books.stream().collect(java.util.stream.Collectors.toMap(com.library.loan.client.CatalogClient.BookBatchResponse::getBookId, com.library.loan.client.CatalogClient.BookBatchResponse::getTitle));

        return page.map(loan -> {
            com.library.loan.dto.AdminBorrowRequestDto dto = new com.library.loan.dto.AdminBorrowRequestDto();
            dto.setLoanId(loan.getLoanId());
            dto.setMemberId(loan.getMemberId());
            dto.setMemberName(memberNameMap.getOrDefault(loan.getMemberId(), "Unknown"));
            
            String booksSummary = loan.getItems().stream()
                .map(item -> bookTitleMap.getOrDefault(item.getBookId(), "Unknown Book"))
                .collect(java.util.stream.Collectors.joining(", "));
            dto.setRequestedBooksSummary(booksSummary);
            dto.setRequestedAt(loan.getCreatedAt());
            dto.setStatus(loan.getStatus().name());
            return dto;
        });
    }

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public com.library.loan.dto.AdminBorrowRequestDetailDto getAdminBorrowRequestDetails(Integer id) {
        com.library.loan.entity.Loan loan = loanRepository.findById(id).orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "Loan not found"));
        
        com.library.loan.client.MemberClient.MemberResponse member = null;
        try {
            member = memberClient.getMember(loan.getMemberId());
        } catch(Exception e) {
            // Ignore
        }
        
        java.util.List<Integer> bookIds = loan.getItems().stream().map(com.library.loan.entity.LoanItem::getBookId).distinct().toList();
        java.util.List<com.library.loan.client.CatalogClient.BookBatchResponse> books = bookIds.isEmpty() ? java.util.List.of() : catalogClient.getBooksBatch(bookIds).join();
        java.util.Map<Integer, com.library.loan.client.CatalogClient.BookBatchResponse> bookMap = books.stream().collect(java.util.stream.Collectors.toMap(com.library.loan.client.CatalogClient.BookBatchResponse::getBookId, b -> b));

        com.library.loan.dto.AdminBorrowRequestDetailDto dto = new com.library.loan.dto.AdminBorrowRequestDetailDto();
        dto.setLoanId(loan.getLoanId());
        dto.setRequestedAt(loan.getCreatedAt());
        dto.setStatus(loan.getStatus().name());
        
        com.library.loan.dto.AdminBorrowRequestDetailDto.MemberInfoDto memberInfo = new com.library.loan.dto.AdminBorrowRequestDetailDto.MemberInfoDto();
        memberInfo.setMemberId(loan.getMemberId());
        if (member != null) {
            memberInfo.setFullName(member.getFullName());
            memberInfo.setEmail(member.getEmail());
            memberInfo.setMembershipNumber(member.getMembershipNumber());
            memberInfo.setCurrentActiveLoans(0); // Optional
        }
        dto.setMember(memberInfo);
        
        java.util.List<com.library.loan.dto.AdminBorrowRequestDetailDto.RequestedBookDto> requestedBooks = loan.getItems().stream().map(item -> {
            com.library.loan.dto.AdminBorrowRequestDetailDto.RequestedBookDto rb = new com.library.loan.dto.AdminBorrowRequestDetailDto.RequestedBookDto();
            rb.setLoanItemId(item.getLoanItemId());
            rb.setBookId(item.getBookId());
            rb.setBookType(item.getBookType() != null ? item.getBookType().name() : "PHYSICAL");
            com.library.loan.client.CatalogClient.BookBatchResponse book = bookMap.get(item.getBookId());
            if (book != null) {
                rb.setTitle(book.getTitle());
                rb.setIsbn(book.getIsbn());
                rb.setAuthorName(book.getAuthorName());
                rb.setCategoryName(book.getCategoryName());
                rb.setCoverImage(book.getCoverImage());
            }
            return rb;
        }).toList();
        dto.setRequestedBooks(requestedBooks);
        
        return dto;
    }

    @org.springframework.transaction.annotation.Transactional
    public com.library.loan.dto.LoanDto approveRequest(Integer id, com.library.loan.dto.ApproveRequestDto request, String approverEmail) {
        com.library.loan.entity.Loan loan = loanRepository.findById(id).orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "Loan not found"));
        if (loan.getStatus() != com.library.loan.entity.Status.PENDING) {
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST, "Loan is not pending");
        }

        // Validate copy assignments
        for (com.library.loan.entity.LoanItem item : loan.getItems()) {
            if (item.getBookType() == null || item.getBookType() == com.library.loan.entity.BookType.PHYSICAL) {
                Integer copyId = request.getCopyAssignments() != null ? request.getCopyAssignments().get(item.getLoanItemId()) : null;
                if (copyId == null) {
                    throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST, "Missing copy assignment for item " + item.getLoanItemId());
                }
                
                // Concurrency Check: verify copy is still ACTIVE
                java.util.List<com.library.loan.client.CatalogClient.BookCopyResponse> availableCopies = catalogClient.getAvailableCopies(item.getBookId());
                boolean isAvailable = availableCopies.stream().anyMatch(c -> c.getCopyId().equals(copyId) && "ACTIVE".equals(c.getStatus()));
                
                if (!isAvailable) {
                    throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.CONFLICT, "The selected book copy is no longer available. Please select another copy.");
                }
                
                item.setCopyId(copyId);
                item.setStatus(com.library.loan.entity.Status.PENDING);
                
                catalogClient.updateCopyStatus(copyId, "PENDING");
            } else {
                item.setStatus(com.library.loan.entity.Status.PENDING);
            }
        }
        
        loan.setStatus(com.library.loan.entity.Status.APPROVED);
        loan.setApprovedBy(approverEmail);
        loan.setApprovedAt(java.time.LocalDateTime.now());
        
        return mapper.toDto(loanRepository.save(loan));
    }

    @org.springframework.transaction.annotation.Transactional
    public com.library.loan.dto.LoanDto rejectRequest(Integer id, com.library.loan.dto.RejectRequestDto request, String approverEmail) {
        com.library.loan.entity.Loan loan = loanRepository.findById(id).orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "Loan not found"));
        if (loan.getStatus() != com.library.loan.entity.Status.PENDING) {
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST, "Loan is not pending");
        }
        
        loan.setStatus(com.library.loan.entity.Status.REJECTED);
        loan.setRejectionReason(request.getReason());
        loan.setApprovedBy(approverEmail);
        loan.setApprovedAt(java.time.LocalDateTime.now());
        
        for (com.library.loan.entity.LoanItem item : loan.getItems()) {
            item.setStatus(com.library.loan.entity.Status.CANCELLED);
        }
        
        return mapper.toDto(loanRepository.save(loan));
    }

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public com.library.loan.dto.MemberReadingStatsDto getMemberReadingStats(Integer memberId) {
        long booksBorrowed = loanItemRepository.countBorrowedBooksByMemberId(
                memberId, 
                java.util.List.of(com.library.loan.entity.Status.PENDING, com.library.loan.entity.Status.CANCELLED, com.library.loan.entity.Status.REJECTED)
        );
        
        long currentlyReading = loanItemRepository.countCurrentlyReadingByMemberId(
                memberId, 
                java.util.List.of(com.library.loan.entity.Status.ON_LOAN, com.library.loan.entity.Status.OVERDUE)
        );

        return com.library.loan.dto.MemberReadingStatsDto.builder()
                .booksBorrowed(booksBorrowed)
                .currentlyReading(currentlyReading)
                .dayStreak(0) // Will be fetched from member-service on frontend
                .savedQuotes(0) // Will be fetched from member-service on frontend
                .build();
    }
}
