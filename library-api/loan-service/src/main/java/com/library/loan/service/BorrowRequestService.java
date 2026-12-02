package com.library.loan.service;

import com.library.loan.client.CatalogClient;
import com.library.loan.client.MemberClient;
import com.library.loan.client.FineClient;
import com.library.loan.dto.borrowrequest.*;
import com.library.loan.entity.Loan;
import com.library.loan.entity.LoanItem;
import com.library.loan.entity.Status;
import com.library.loan.repository.LoanItemRepository;
import com.library.loan.repository.LoanRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class BorrowRequestService {

    private final LoanRepository loanRepository;
    private final LoanItemRepository loanItemRepository;
    private final CatalogClient catalogClient;
    private final MemberClient memberClient;
    private final FineClient fineClient;
    private final com.library.loan.client.NotificationClient notificationClient;
    private final com.library.loan.mapper.LoanMapper loanMapper;

    @Transactional(readOnly = true)
    public BorrowRequestStatsDto getStatistics() {
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = LocalDate.now().atTime(LocalTime.MAX);

        long pending = loanRepository.countByStatus(Status.PENDING);
        long approvedToday = loanRepository.countByStatusAndApprovedAtBetween(Status.APPROVED, startOfDay, endOfDay);
        long rejectedToday = loanRepository.countByStatusAndUpdatedAtBetween(Status.CANCELLED, startOfDay, endOfDay);
        
        // Simplified average processing time logic for demonstration
        double avgProcessingTimeHours = 0.0;
        List<Loan> recentlyApproved = loanRepository.findByStatusAndApprovedAtBetween(Status.APPROVED, startOfDay.minusDays(7), endOfDay);
        if (!recentlyApproved.isEmpty()) {
            long totalMinutes = 0;
            for (Loan l : recentlyApproved) {
                if (l.getCreatedAt() != null && l.getApprovedAt() != null) {
                    totalMinutes += ChronoUnit.MINUTES.between(l.getCreatedAt(), l.getApprovedAt());
                }
            }
            avgProcessingTimeHours = (double) totalMinutes / 60.0 / recentlyApproved.size();
        }

        return BorrowRequestStatsDto.builder()
                .pendingRequests(pending)
                .approvedToday(approvedToday)
                .rejectedToday(rejectedToday)
                .averageProcessingTimeHours(Math.round(avgProcessingTimeHours * 10.0) / 10.0)
                .build();
    }

    @Transactional(readOnly = true)
    public Page<BorrowRequestListDto> getBorrowRequests(String keyword, LocalDate requestDate, Pageable pageable) {
        log.info("Load Borrow Requests");
        
        Page<Loan> loans = loanRepository.findPendingBorrowRequests(
                keyword != null && !keyword.isBlank() ? "%" + keyword.trim().toLowerCase() + "%" : null,
                requestDate != null ? requestDate.atStartOfDay() : null,
                requestDate != null ? requestDate.atTime(LocalTime.MAX) : null,
                pageable);

        if (loans.isEmpty()) return Page.empty(pageable);

        List<Integer> memberIds = loans.stream().map(Loan::getMemberId).distinct().toList();
        Map<Integer, MemberClient.MemberResponse> members = fetchMembers(memberIds);

        return loans.map(loan -> {
            MemberClient.MemberResponse member = members.get(loan.getMemberId());
            return BorrowRequestListDto.builder()
                    .loanId(loan.getLoanId())
                    .memberId(loan.getMemberId())
                    .avatarUrl(member != null ? member.getAvatarUrl() : null)
                    .memberName(member != null ? member.getFullName() : "Unknown Member")
                    .membershipNumber(member != null ? member.getMembershipNumber() : "Unknown")
                    .requestedBookCount(loan.getTotalItems())
                    .createdAt(loan.getCreatedAt())
                    .status(loan.getStatus().name())
                    .build();
        });
    }

    @Transactional(readOnly = true)
    public BorrowRequestDetailDto getBorrowRequestDetails(Integer loanId) {
        log.info("Load Request Details for LoanId: {}", loanId);
        
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Loan not found"));
                
        MemberClient.MemberResponse member = fetchMember(loan.getMemberId());
        FineClient.MemberFineStatsResponse fineStats = fetchFineStats(loan.getMemberId());
        
        List<Integer> bookIds = loan.getItems().stream().map(LoanItem::getBookId).toList();
        Map<Integer, CatalogClient.BookBatchResponse> books = fetchBooks(bookIds);

        BorrowRequestDetailDto.MemberInfoDto memberInfo = BorrowRequestDetailDto.MemberInfoDto.builder()
                .memberId(loan.getMemberId())
                .memberName(member != null ? member.getFullName() : "Unknown")
                .avatarUrl(member != null ? member.getAvatarUrl() : null)
                .email(member != null ? member.getEmail() : null)
                .phone(member != null ? member.getPhone() : null)
                .membershipNumber(member != null ? member.getMembershipNumber() : "Unknown")
                .currentActiveLoans((int) loanRepository.countByMemberIdAndStatus(loan.getMemberId(), Status.ACTIVE))
                .outstandingFineCount(fineStats != null ? fineStats.getOutstandingFineCount() : 0)
                .build();

        BorrowRequestDetailDto.LoanInfoDto loanInfo = BorrowRequestDetailDto.LoanInfoDto.builder()
                .loanId(loan.getLoanId())
                .createdAt(loan.getCreatedAt())
                .status(loan.getStatus().name())
                .requestedBookCount(loan.getTotalItems())
                .build();

        List<BorrowRequestDetailDto.RequestedBookDto> requestedBooks = loan.getItems().stream().map(item -> {
            CatalogClient.BookBatchResponse book = books.get(item.getBookId());
            return BorrowRequestDetailDto.RequestedBookDto.builder()
                    .loanItemId(item.getLoanItemId())
                    .bookId(item.getBookId())
                    .title(book != null ? book.getTitle() : "Unknown Book")
                    .authorName(book != null ? book.getAuthorName() : "Unknown Author")
                    .categoryName(book != null ? book.getCategoryName() : "Unknown Category")
                    .coverImage(book != null ? book.getCoverImage() : null)
                    .bookType(item.getBookType().name())
                    .copyId(item.getCopyId())
                    .build();
        }).toList();

        return BorrowRequestDetailDto.builder()
                .memberInfo(memberInfo)
                .loanInfo(loanInfo)
                .requestedBooks(requestedBooks)
                .build();
    }

    @Transactional
    public BorrowRequestDetailDto.RequestedBookDto assignCopy(Integer loanItemId, Integer copyId) {
        log.info("Assign Book Copy: copyId {} to loanItemId {}", copyId, loanItemId);
        
        LoanItem item = loanItemRepository.findById(loanItemId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Loan Item not found"));
                
        if (item.getLoan().getStatus() != Status.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Loan must be PENDING");
        }

        // We assume BookCopy status validation is also done here or in catalog service.
        item.setCopyId(copyId);
        item = loanItemRepository.save(item);
        
        CatalogClient.BookBatchResponse book = fetchBooks(List.of(item.getBookId())).get(item.getBookId());

        return BorrowRequestDetailDto.RequestedBookDto.builder()
                .loanItemId(item.getLoanItemId())
                .bookId(item.getBookId())
                .title(book != null ? book.getTitle() : "Unknown Book")
                .authorName(book != null ? book.getAuthorName() : "Unknown Author")
                .categoryName(book != null ? book.getCategoryName() : "Unknown Category")
                .coverImage(book != null ? book.getCoverImage() : null)
                .bookType(item.getBookType().name())
                .copyId(item.getCopyId())
                .build();
    }

    @Transactional
    public com.library.loan.dto.LoanDto approveRequest(Integer loanId, String approverEmail) {
        log.info("Approve Request Started - LoanId: {}", loanId);
        String correlationId = UUID.randomUUID().toString();
        log.info("Transaction Started: {}", correlationId);

        try {
            Loan loan = loanRepository.findById(loanId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Loan not found"));
                    
            if (loan.getStatus() != Status.PENDING) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Loan already processed");
            }
            
            List<Integer> copyIds = new ArrayList<>();
            for (LoanItem item : loan.getItems()) {
                if (item.getBookType() == com.library.loan.entity.BookType.PHYSICAL) {
                    if (item.getCopyId() == null) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Validation failed: All physical books must have a copy assigned.");
                    }
                    copyIds.add(item.getCopyId());
                }
            }
            
            if (!copyIds.isEmpty()) {
                try {
                    catalogClient.reserveCopies(copyIds);
                } catch (RuntimeException ex) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Book Copy already reserved");
                }
            }

            loan.setStatus(Status.APPROVED);
            loan.setApprovedBy(approverEmail);
            loan.setApprovedAt(LocalDateTime.now());
            
            for (LoanItem item : loan.getItems()) {
                if (item.getBookType() == com.library.loan.entity.BookType.PHYSICAL) {
                    item.setStatus(Status.PENDING);
                } else {
                    item.setStatus(Status.ACTIVE);
                    item.setBorrowedAt(LocalDateTime.now());
                }
            }
            
            Loan saved = loanRepository.save(loan);
            log.info("Transaction Committed: {}", correlationId);

            try {
                notificationClient.createNotification(com.library.loan.client.NotificationClient.CreateNotificationRequest.builder()
                        .memberId(loan.getMemberId())
                        .type("BORROW_REQUEST_APPROVED")
                        .message("Yêu cầu mượn sách LN-" + loan.getLoanId() + " của bạn đã được duyệt! Sách đã sẵn sàng tại quầy, vui lòng đến nhận.")
                        .deduplicationKey("APPROVE-" + loan.getLoanId())
                        .build());
            } catch (Exception ex) {
                log.warn("Failed to notify member of approval: {}", ex.getMessage());
            }

            return loanMapper.toDto(saved);
            
        } catch (Exception e) {
            log.error("Transaction Rolled Back: {}", correlationId, e);
            throw e;
        }
    }

    @Transactional
    public com.library.loan.dto.LoanDto rejectRequest(Integer loanId, String reason, String rejectorEmail) {
        log.info("Reject Request - LoanId: {}", loanId);
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Loan not found"));
                
        if (loan.getStatus() != Status.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Loan already processed");
        }
        
        loan.setStatus(Status.CANCELLED);
        loan.setRejectionReason(reason);
        loan.setApprovedBy(rejectorEmail);
        loan.setApprovedAt(LocalDateTime.now());
        
        for (LoanItem item : loan.getItems()) {
            item.setStatus(Status.CANCELLED);
        }
        
        Loan saved = loanRepository.save(loan);

        try {
            notificationClient.createNotification(com.library.loan.client.NotificationClient.CreateNotificationRequest.builder()
                    .memberId(loan.getMemberId())
                    .type("BORROW_REQUEST_REJECTED")
                    .message("Yêu cầu mượn sách LN-" + loan.getLoanId() + " đã bị từ chối. Lý do: " + (reason != null ? reason : "Không có lý do cụ thể."))
                    .deduplicationKey("REJECT-" + loan.getLoanId())
                    .build());
        } catch (Exception ex) {
            log.warn("Failed to notify member of rejection: {}", ex.getMessage());
        }

        return loanMapper.toDto(saved);
    }

    @Transactional(readOnly = true)
    public byte[] exportBorrowRequests(String keyword, LocalDate requestDate) {
        log.info("Export Borrow Requests");
        Page<Loan> loans = loanRepository.findPendingBorrowRequests(
                keyword != null && !keyword.isBlank() ? "%" + keyword.trim().toLowerCase() + "%" : null,
                requestDate != null ? requestDate.atStartOfDay() : null,
                requestDate != null ? requestDate.atTime(LocalTime.MAX) : null,
                Pageable.unpaged());

        List<Integer> memberIds = loans.stream().map(Loan::getMemberId).distinct().toList();
        Map<Integer, MemberClient.MemberResponse> members = fetchMembers(memberIds);
        
        List<Integer> bookIds = loans.stream().flatMap(l -> l.getItems().stream()).map(LoanItem::getBookId).distinct().toList();
        Map<Integer, CatalogClient.BookBatchResponse> books = fetchBooks(bookIds);

        StringBuilder csv = new StringBuilder();
        csv.append("Member Name,Membership Number,Book Titles,Requested Date,Status\n");

        for (Loan loan : loans.getContent()) {
            MemberClient.MemberResponse member = members.get(loan.getMemberId());
            String memberName = member != null ? member.getFullName() : "Unknown";
            String membershipNumber = member != null ? member.getMembershipNumber() : "Unknown";
            
            String bookTitles = loan.getItems().stream()
                    .map(item -> books.containsKey(item.getBookId()) ? books.get(item.getBookId()).getTitle() : "Unknown Book")
                    .collect(Collectors.joining("; "));
                    
            String requestedDate = loan.getCreatedAt() != null ? loan.getCreatedAt().toString() : "";
            
            csv.append(String.format("\"%s\",\"%s\",\"%s\",\"%s\",\"%s\"\n",
                    memberName, membershipNumber, bookTitles, requestedDate, loan.getStatus().name()));
        }

        return csv.toString().getBytes();
    }

    private MemberClient.MemberResponse fetchMember(Integer memberId) {
        try {
            return memberClient.getMember(memberId);
        } catch (Exception e) {
            log.error("Failed to fetch member {}", memberId, e);
            return null;
        }
    }

    private Map<Integer, MemberClient.MemberResponse> fetchMembers(List<Integer> memberIds) {
        // Fallback to fetch individually if batch doesn't exist. In real world, use batch.
        return memberIds.stream()
                .distinct()
                .map(this::fetchMember)
                .filter(java.util.Objects::nonNull)
                .collect(Collectors.toMap(MemberClient.MemberResponse::getMemberId, m -> m));
    }
    
    private FineClient.MemberFineStatsResponse fetchFineStats(Integer memberId) {
        try {
            List<FineClient.MemberFineStatsResponse> stats = fineClient.getFineStatsBatch(List.of(memberId)).join();
            if (stats != null && !stats.isEmpty()) {
                return stats.get(0);
            }
        } catch (Exception e) {
            log.error("Failed to fetch fine stats for member {}", memberId, e);
        }
        return null;
    }

    private Map<Integer, CatalogClient.BookBatchResponse> fetchBooks(List<Integer> bookIds) {
        try {
            List<CatalogClient.BookBatchResponse> responses = catalogClient.getBooksBatch(bookIds).join();
            if (responses != null) {
                return responses.stream().collect(Collectors.toMap(CatalogClient.BookBatchResponse::getBookId, b -> b));
            }
        } catch (Exception e) {
            log.error("Failed to fetch books batch", e);
        }
        return Map.of();
    }
}
