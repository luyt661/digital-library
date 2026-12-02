package com.library.loan.service;

import com.library.loan.client.CatalogClient;
import com.library.loan.client.MemberClient;
import com.library.loan.dto.pickup.PickupSummaryDto;
import com.library.loan.dto.pickup.ReadyForPickupDetailDto;
import com.library.loan.dto.pickup.ReadyForPickupListDto;
import com.library.loan.entity.Loan;
import com.library.loan.entity.LoanItem;
import com.library.loan.entity.Status;
import com.library.loan.repository.LoanItemRepository;
import com.library.loan.repository.LoanRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReadyForPickupService {

    private final LoanRepository loanRepository;
    private final LoanItemRepository loanItemRepository;
    private final MemberClient memberClient;
    private final CatalogClient catalogClient;
    private final BorrowingPolicyService borrowingPolicyService;
    private final com.library.loan.client.NotificationClient notificationClient;

    @Transactional(readOnly = true)
    public PickupSummaryDto getSummary() {
        LocalDateTime startOfDay = LocalDateTime.now().toLocalDate().atStartOfDay();
        LocalDateTime endOfDay = startOfDay.plusDays(1).minusNanos(1);
        int expirationHours = borrowingPolicyService.getActivePolicyEntity().getReservationExpirationHours();
        LocalDateTime expiredThreshold = LocalDateTime.now().minusHours(expirationHours);

        long waitingForPickup = loanRepository.count((root, query, cb) -> cb.equal(root.get("status"), Status.APPROVED));
        long pickingUpToday = loanRepository.count((root, query, cb) -> cb.and(
                cb.equal(root.get("status"), Status.ACTIVE),
                cb.between(root.get("borrowedAt"), startOfDay, endOfDay)
        ));
        long expiredPickups = loanRepository.count((root, query, cb) -> cb.and(
                cb.equal(root.get("status"), Status.APPROVED),
                cb.lessThan(root.get("approvedAt"), expiredThreshold)
        ));
        long completedPickupsToday = pickingUpToday; // As per requirements, these are the same conceptually

        return PickupSummaryDto.builder()
                .waitingForPickup(waitingForPickup)
                .pickingUpToday(pickingUpToday)
                .expiredPickups(expiredPickups)
                .completedPickupsToday(completedPickupsToday)
                .build();
    }

    @Transactional(readOnly = true)
    public Page<ReadyForPickupListDto> getReadyForPickupList(String keyword, String pickupStatus, Pageable pageable) {
        log.info("Load Ready For Pickup page with keyword: {}, status: {}", keyword, pickupStatus);
        
        Specification<Loan> spec = Specification.where((root, query, cb) -> cb.equal(root.get("status"), Status.APPROVED));
        
        if (keyword != null && !keyword.isBlank()) {
            // In a real scenario, keyword search might need to join tables or call external APIs
            // For simplicity, we just filter by loanId if it's numeric
            try {
                Integer loanId = Integer.parseInt(keyword.replace("#L-", ""));
                spec = spec.and((root, query, cb) -> cb.equal(root.get("loanId"), loanId));
            } catch (NumberFormatException ignored) {}
        }
        
        Page<Loan> page = loanRepository.findAll(spec, pageable);
        
        List<Integer> memberIds = page.getContent().stream().map(Loan::getMemberId).distinct().toList();
        List<MemberClient.MemberBatchResponse> members = memberIds.isEmpty() ? List.of() : memberClient.getMembersBatch(memberIds).join();
        Map<Integer, MemberClient.MemberBatchResponse> memberMap = members.stream().collect(Collectors.toMap(MemberClient.MemberBatchResponse::getMemberId, m -> m));
        
        List<Integer> bookIds = page.getContent().stream().flatMap(l -> l.getItems().stream()).map(LoanItem::getBookId).distinct().toList();
        List<CatalogClient.BookBatchResponse> books = bookIds.isEmpty() ? List.of() : catalogClient.getBooksBatch(bookIds).join();
        Map<Integer, String> bookTitleMap = books.stream().collect(Collectors.toMap(CatalogClient.BookBatchResponse::getBookId, CatalogClient.BookBatchResponse::getTitle));

        return page.map(loan -> {
            MemberClient.MemberBatchResponse member = memberMap.get(loan.getMemberId());
            
            String booksSummary = loan.getItems().stream()
                .map(item -> bookTitleMap.getOrDefault(item.getBookId(), "Unknown Book"))
                .collect(Collectors.joining(", "));
                
            return ReadyForPickupListDto.builder()
                    .loanId(loan.getLoanId())
                    .memberId(loan.getMemberId())
                    .membershipNumber(member != null && member.getMembershipNumber() != null ? member.getMembershipNumber() : "Unknown")
                    .memberName(member != null && member.getFullName() != null ? member.getFullName() : "Unknown")
                    .avatar(member != null ? member.getAvatarUrl() : null)
                    .bookTitles(booksSummary)
                    .assignedCopies(loan.getItems().size())
                    .approvedAt(loan.getApprovedAt())
                    .pickupDeadline(loan.getApprovedAt() != null ? loan.getApprovedAt().plusHours(borrowingPolicyService.getActivePolicyEntity().getReservationExpirationHours()) : null)
                    .waitingTime(calculateWaitingTime(loan.getApprovedAt()))
                    .status("Waiting for Pickup")
                    .build();
        });
    }

    @Transactional(readOnly = true)
    public ReadyForPickupDetailDto getReadyForPickupDetail(Integer loanId) {
        log.info("View Details for loan {}", loanId);
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Loan not found"));
                
        MemberClient.MemberResponse member = null;
        try {
            member = memberClient.getMember(loan.getMemberId());
        } catch(Exception e) {
            log.warn("Could not fetch member details for member {}", loan.getMemberId());
        }
        
        List<Integer> bookIds = loan.getItems().stream().map(LoanItem::getBookId).distinct().toList();
        List<CatalogClient.BookBatchResponse> books = bookIds.isEmpty() ? List.of() : catalogClient.getBooksBatch(bookIds).join();
        Map<Integer, CatalogClient.BookBatchResponse> bookMap = books.stream().collect(Collectors.toMap(CatalogClient.BookBatchResponse::getBookId, b -> b));

        List<Integer> copyIds = loan.getItems().stream().map(LoanItem::getCopyId).filter(id -> id != null).distinct().toList();
        List<CatalogClient.BookCopyDetailResponse> copies = copyIds.isEmpty() ? List.of() : catalogClient.getCopiesBatch(copyIds).join();
        Map<Integer, CatalogClient.BookCopyDetailResponse> copyMap = copies.stream().collect(Collectors.toMap(CatalogClient.BookCopyDetailResponse::getCopyId, c -> c));

        ReadyForPickupDetailDto.MemberInfo memberInfo = ReadyForPickupDetailDto.MemberInfo.builder()
                .memberId(loan.getMemberId())
                .fullName(member != null ? member.getFullName() : "Unknown")
                .membershipNumber(member != null ? member.getMembershipNumber() : "Unknown")
                .email(member != null ? member.getEmail() : null)
                .phone(member != null ? member.getPhone() : null)
                .avatar(member != null ? member.getAvatarUrl() : null)
                .currentActiveLoans((int) loanRepository.countByMemberIdAndStatus(loan.getMemberId(), Status.ACTIVE))
                .build();
                
        ReadyForPickupDetailDto.LoanInfo loanInfo = ReadyForPickupDetailDto.LoanInfo.builder()
                .loanId(loan.getLoanId())
                .approvedAt(loan.getApprovedAt())
                .pickupDeadline(loan.getApprovedAt() != null ? loan.getApprovedAt().plusHours(borrowingPolicyService.getActivePolicyEntity().getReservationExpirationHours()) : null)
                .preparedBy(loan.getApprovedBy())
                .waitingTime(calculateWaitingTime(loan.getApprovedAt()))
                .status("Waiting for Pickup")
                .build();
                
        List<ReadyForPickupDetailDto.AssignedBook> assignedBooks = loan.getItems().stream().map(item -> {
            CatalogClient.BookBatchResponse book = bookMap.get(item.getBookId());
            CatalogClient.BookCopyDetailResponse copy = item.getCopyId() != null ? copyMap.get(item.getCopyId()) : null;
            return ReadyForPickupDetailDto.AssignedBook.builder()
                    .loanItemId(item.getLoanItemId())
                    .bookId(item.getBookId())
                    .copyId(item.getCopyId())
                    .bookType(item.getBookType() != null ? item.getBookType().name() : "PHYSICAL")
                    .bookTitle(book != null ? book.getTitle() : "Unknown")
                    .isbn(book != null ? book.getIsbn() : null)
                    .author(book != null ? book.getAuthorName() : null)
                    .publisher(null)
                    .category(book != null ? book.getCategoryName() : null)
                    .coverImage(book != null ? book.getCoverImage() : null)
                    .barcode(copy != null ? copy.getBarcode() : null)
                    .shelfCode(copy != null ? copy.getShelfCode() : null)
                    .conditionStatus(copy != null ? copy.getConditionStatus() : null)
                    .bookCopyStatus(copy != null ? copy.getStatus() : "PENDING") 
                    .borrowedAt(item.getBorrowedAt())
                    .dueAt(item.getDueAt())
                    .build();
        }).toList();

        return ReadyForPickupDetailDto.builder()
                .member(memberInfo)
                .loan(loanInfo)
                .assignedBooks(assignedBooks)
                .build();
    }

    @Transactional
    public void completePickup(Integer loanId) {
        String correlationId = UUID.randomUUID().toString();
        log.info("[{}] Transaction Started - Complete Pickup for loan {}", correlationId, loanId);
        long startTime = System.currentTimeMillis();
        
        try {
            Loan loan = loanRepository.findById(loanId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Loan not found"));
                    
            if (loan.getStatus() != Status.APPROVED) {
                if (loan.getStatus() == Status.ACTIVE) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Loan already completed");
                }
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Loan must be APPROVED to complete pickup");
            }
            
            LocalDateTime now = LocalDateTime.now();
            
            for (LoanItem item : loan.getItems()) {
                if (item.getCopyId() == null && (item.getBookType() == null || item.getBookType() == com.library.loan.entity.BookType.PHYSICAL)) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Every physical LoanItem must have assigned copy_id");
                }
                
                // Verify BookCopy status
                if (item.getCopyId() != null) {
                    // Update the book copy in catalog service
                    try {
                        catalogClient.updateCopyStatus(item.getCopyId(), "BORROWED");
                    } catch (Exception e) {
                        throw new ResponseStatusException(HttpStatus.CONFLICT, "Book copy no longer available or update failed for copy " + item.getCopyId());
                    }
                }
                
                item.setBorrowedAt(now);
                item.setStatus(Status.ON_LOAN);
                // Due date might have been set during approval, but we can reset it to 14 days from pickup
                item.setDueAt(now.plusDays(borrowingPolicyService.getActivePolicyEntity().getDefaultDurationDays()));
            }
            
            loan.setStatus(Status.ACTIVE);
            loan.setBorrowedAt(now);
            
            loanRepository.save(loan);

            try {
                notificationClient.createNotification(com.library.loan.client.NotificationClient.CreateNotificationRequest.builder()
                        .memberId(loan.getMemberId())
                        .type("BOOK_HANDOVER_COMPLETE")
                        .message("Bạn đã nhận sách thành công cho đơn LN-" + loan.getLoanId() + ". Chúc bạn đọc sách vui vẻ! Hạn trả: " + now.plusDays(borrowingPolicyService.getActivePolicyEntity().getDefaultDurationDays()).toLocalDate())
                        .deduplicationKey("HANDOVER-" + loan.getLoanId())
                        .build());
            } catch (Exception ex) {
                log.warn("Failed to notify member of handover: {}", ex.getMessage());
            }
            
            long duration = System.currentTimeMillis() - startTime;
            log.info("[{}] Transaction Committed - Complete Pickup for loan {} in {}ms", correlationId, loanId, duration);
        } catch (Exception e) {
            long duration = System.currentTimeMillis() - startTime;
            log.error("[{}] Transaction Rolled Back - Complete Pickup for loan {} failed in {}ms. Reason: {}", correlationId, loanId, duration, e.getMessage());
            if (e instanceof ResponseStatusException) {
                throw e;
            }
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Unexpected error", e);
        }
    }
    
    private String calculateWaitingTime(LocalDateTime approvedAt) {
        if (approvedAt == null) return "Unknown";
        
        LocalDateTime now = LocalDateTime.now();
        Duration duration = Duration.between(approvedAt, now);
        
        if (duration.toDays() >= 1) {
            return "Expired";
        }
        
        if (duration.toHours() > 0) {
            return duration.toHours() + " hours";
        }
        
        if (duration.toMinutes() > 0) {
            return duration.toMinutes() + " minutes";
        }
        
        return "Just now";
    }

    @Transactional
    public void removeBookFromRequest(Integer loanId, Integer itemId) {
        log.info("Removing book {} from loan {}", itemId, loanId);
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Loan not found"));

        if (loan.getStatus() != Status.APPROVED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Loan must be in APPROVED status (Ready for Pickup)");
        }

        LoanItem item = loan.getItems().stream()
                .filter(i -> i.getLoanItemId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Loan item not found"));

        // Release reservation in catalog service
        if (item.getCopyId() != null) {
            try {
                catalogClient.updateCopyStatus(item.getCopyId(), "ACTIVE");
            } catch (Exception e) {
                log.warn("Failed to release copy {} in catalog service", item.getCopyId(), e);
            }
        }

        loan.getItems().remove(item);
        loanItemRepository.delete(item);

        if (loan.getItems().isEmpty()) {
            log.info("Loan {} has no items left. Cancelling loan.", loanId);
            loan.setStatus(Status.CANCELLED);
            loan.setRejectionReason("All items removed during pickup preparation.");
            loan.setUpdatedAt(LocalDateTime.now());
        } else {
            loan.setTotalItems(loan.getItems().size());
            loan.setUpdatedAt(LocalDateTime.now());
        }
        loanRepository.save(loan);
    }

    @Transactional
    public void changeBarcode(Integer loanId, Integer itemId, String newBarcode) {
        log.info("Changing barcode to {} for item {} in loan {}", newBarcode, itemId, loanId);
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Loan not found"));

        if (loan.getStatus() != Status.APPROVED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Loan must be in APPROVED status (Ready for Pickup)");
        }

        LoanItem item = loan.getItems().stream()
                .filter(i -> i.getLoanItemId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Loan item not found"));

        CatalogClient.BookCopyDetailResponse newCopy = catalogClient.getBookCopyByBarcode(newBarcode);
        if (newCopy == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No book copy found with barcode " + newBarcode);
        }
        
        if (!"ACTIVE".equals(newCopy.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Book copy is not ACTIVE");
        }
        
        if (!newCopy.getBookId().equals(item.getBookId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "New barcode belongs to a different book title");
        }

        // Un-reserve old copy
        if (item.getCopyId() != null) {
            try {
                catalogClient.updateCopyStatus(item.getCopyId(), "ACTIVE");
            } catch (Exception e) {
                log.warn("Failed to release old copy {} in catalog service", item.getCopyId(), e);
            }
        }

        // Reserve new copy
        try {
            catalogClient.reserveCopies(List.of(newCopy.getCopyId()));
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Failed to reserve the new book copy");
        }

        item.setCopyId(newCopy.getCopyId());
        loanItemRepository.save(item);
    }
}
