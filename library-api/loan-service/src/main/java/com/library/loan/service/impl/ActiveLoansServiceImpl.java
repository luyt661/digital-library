package com.library.loan.service.impl;

import com.library.loan.client.CatalogClient;
import com.library.loan.client.MemberClient;
import com.library.loan.dto.activeloan.ActiveLoanDetailResponse;
import com.library.loan.dto.activeloan.ActiveLoanResponse;
import com.library.loan.dto.activeloan.ActiveLoansStatsResponse;
import com.library.loan.entity.Loan;
import com.library.loan.entity.LoanItem;
import com.library.loan.entity.Status;
import com.library.loan.repository.LoanItemRepository;
import com.library.loan.repository.LoanRepository;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.concurrent.CompletableFuture;

@Slf4j
@Service
@RequiredArgsConstructor
public class ActiveLoansServiceImpl implements com.library.loan.service.ActiveLoansService {

    private final LoanRepository loanRepository;
    private final LoanItemRepository loanItemRepository;
    private final MemberClient memberClient;
    private final CatalogClient catalogClient;
    private final com.library.loan.client.FineClient fineClient;
    private final com.library.loan.client.NotificationClient notificationClient;
    private final com.library.loan.repository.ReservationRepository reservationRepository;
    private final com.library.loan.mapper.ActiveLoanMapper activeLoanMapper;

    @Transactional(readOnly = true)
    public ActiveLoansStatsResponse getStatistics() {
        long totalActiveLoans = loanRepository.countByStatus(Status.ACTIVE);
        long currentlyBorrowedBooks = loanItemRepository.countByLoan_StatusAndReturnedAtIsNull(Status.ACTIVE);
        
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = LocalDate.now().atTime(LocalTime.MAX);
        
        long overdueLoans = loanItemRepository.countByLoan_StatusAndReturnedAtIsNullAndDueAtBefore(Status.ACTIVE, startOfDay);
        long dueToday = loanItemRepository.countByLoan_StatusAndReturnedAtIsNullAndDueAtBetween(Status.ACTIVE, startOfDay, endOfDay);

        return ActiveLoansStatsResponse.builder()
                .totalActiveLoans(totalActiveLoans)
                .currentlyBorrowedBooks(currentlyBorrowedBooks)
                .overdueLoans(overdueLoans)
                .dueToday(dueToday)
                .build();
    }

    @Transactional(readOnly = true)
    public Page<ActiveLoanResponse> getActiveLoansList(String keyword, String loanStatusFilter, String dueDateFilter, Integer categoryId, Integer authorId, Integer publisherId, Pageable pageable) {
        
        List<Integer> memberIds = null;
        List<Integer> bookIds = null;

        boolean hasMemberSearch = keyword != null && !keyword.isBlank();
        boolean hasBookSearch = (keyword != null && !keyword.isBlank()) || categoryId != null || authorId != null || publisherId != null;

        if (hasMemberSearch) {
            try {
                memberIds = memberClient.searchMemberIds(keyword).get();
            } catch (Exception e) {
                log.error("Failed to search members", e);
                memberIds = List.of();
            }
        }

        if (hasBookSearch) {
            try {
                bookIds = catalogClient.searchBookIds(keyword, categoryId, authorId, publisherId).get();
            } catch (Exception e) {
                log.error("Failed to search books", e);
                bookIds = List.of();
            }
        }

        Specification<Loan> spec = buildSpecification(keyword, loanStatusFilter, dueDateFilter, memberIds, bookIds);
        
        Page<Loan> loansPage = loanRepository.findAll(spec, pageable);

        if (loansPage.isEmpty()) {
            return Page.empty(pageable);
        }

        // Fetch Member data
        List<Integer> currentMemberIds = loansPage.stream().map(Loan::getMemberId).distinct().collect(Collectors.toList());
        Map<Integer, MemberClient.MemberBatchResponse> memberMap = fetchMembersMap(currentMemberIds);

        // Fetch Book data
        List<Integer> currentBookIds = loansPage.stream()
                .flatMap(l -> l.getItems().stream())
                .map(LoanItem::getBookId)
                .distinct()
                .collect(Collectors.toList());
        Map<Integer, CatalogClient.BookBatchResponse> bookMap = fetchBooksMap(currentBookIds);

        return loansPage.map(loan -> activeLoanMapper.toListResponse(loan, memberMap, bookMap));
    }

    private Specification<Loan> buildSpecification(String keyword, String loanStatusFilter, String dueDateFilter, List<Integer> memberIds, List<Integer> bookIds) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            
            // Only ACTIVE and OVERDUE loans
            predicates.add(root.get("status").in(List.of(Status.ACTIVE, Status.OVERDUE)));
            
            query.distinct(true);
            Join<Loan, LoanItem> items = root.join("items", JoinType.LEFT);

            // Keyword / Book / Member Search
            if (keyword != null && !keyword.isBlank()) {
                List<Predicate> searchPredicates = new ArrayList<>();
                try {
                    Integer loanId = Integer.parseInt(keyword.replace("#L-", "").trim());
                    searchPredicates.add(cb.equal(root.get("loanId"), loanId));
                } catch (NumberFormatException ignored) {}
                
                if (memberIds != null && !memberIds.isEmpty()) {
                    searchPredicates.add(root.get("memberId").in(memberIds));
                }
                if (bookIds != null && !bookIds.isEmpty()) {
                    searchPredicates.add(items.get("bookId").in(bookIds));
                }
                
                if (searchPredicates.isEmpty()) {
                    predicates.add(cb.disjunction()); // Force false if keyword matches nothing
                } else {
                    predicates.add(cb.or(searchPredicates.toArray(new Predicate[0])));
                }
            } else if (bookIds != null) {
                // If there's no keyword but there are category/author/publisher filters
                if (bookIds.isEmpty()) {
                    predicates.add(cb.disjunction());
                } else {
                    predicates.add(items.get("bookId").in(bookIds));
                }
            }

            // Loan Status Filter (Overdue, Due Today, etc on Items)
            if (loanStatusFilter != null && !loanStatusFilter.isBlank()) {
                LocalDateTime now = LocalDateTime.now();
                LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
                LocalDateTime endOfDay = LocalDate.now().atTime(LocalTime.MAX);
                
                if ("OVERDUE".equalsIgnoreCase(loanStatusFilter)) {
                    predicates.add(cb.lessThan(items.get("dueAt"), startOfDay));
                    predicates.add(cb.isNull(items.get("returnedAt")));
                } else if ("DUE_TODAY".equalsIgnoreCase(loanStatusFilter)) {
                    predicates.add(cb.between(items.get("dueAt"), startOfDay, endOfDay));
                    predicates.add(cb.isNull(items.get("returnedAt")));
                } else if ("RETURNED".equalsIgnoreCase(loanStatusFilter)) {
                    predicates.add(cb.isNotNull(items.get("returnedAt")));
                }
            }

            // Due Date filter
            if (dueDateFilter != null && !dueDateFilter.isBlank()) {
                try {
                    LocalDate date = LocalDate.parse(dueDateFilter);
                    predicates.add(cb.between(items.get("dueAt"), date.atStartOfDay(), date.atTime(LocalTime.MAX)));
                } catch (Exception ignored) {}
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private Map<Integer, MemberClient.MemberBatchResponse> fetchMembersMap(List<Integer> ids) {
        if (ids.isEmpty()) return Map.of();
        try {
            return memberClient.getMembersBatch(ids).get().stream()
                    .collect(Collectors.toMap(MemberClient.MemberBatchResponse::getMemberId, m -> m, (a, b) -> a));
        } catch (Exception e) {
            log.error("Failed to fetch members batch", e);
            return Map.of();
        }
    }

    private Map<Integer, CatalogClient.BookBatchResponse> fetchBooksMap(List<Integer> ids) {
        if (ids.isEmpty()) return Map.of();
        try {
            return catalogClient.getBooksBatch(ids).get().stream()
                    .collect(Collectors.toMap(CatalogClient.BookBatchResponse::getBookId, b -> b, (a, b) -> a));
        } catch (Exception e) {
            log.error("Failed to fetch books batch", e);
            return Map.of();
        }
    }

    @Transactional(readOnly = true)
    public ActiveLoanDetailResponse getActiveLoanDetail(Integer loanId) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new RuntimeException("Loan not found"));
                
        MemberClient.MemberResponse memberResponse = null;
        try {
            memberResponse = memberClient.getMember(loan.getMemberId());
        } catch (Exception e) {
            log.error("Failed to fetch member detail", e);
        }

        List<Integer> bookIds = loan.getItems().stream().map(LoanItem::getBookId).distinct().collect(Collectors.toList());
        Map<Integer, CatalogClient.BookBatchResponse> bookMap = fetchBooksMap(bookIds);
        
        List<Integer> copyIds = loan.getItems().stream().map(LoanItem::getCopyId).filter(id -> id != null).distinct().collect(Collectors.toList());
        Map<Integer, CatalogClient.BookCopyDetailResponse> copyMap = fetchCopiesMap(copyIds);

        return activeLoanMapper.toDetailResponse(loan, memberResponse, bookMap, copyMap);
    }
    
    private Map<Integer, CatalogClient.BookCopyDetailResponse> fetchCopiesMap(List<Integer> ids) {
        if (ids.isEmpty()) return Map.of();
        try {
            return catalogClient.getCopiesBatch(ids).get().stream()
                    .collect(Collectors.toMap(CatalogClient.BookCopyDetailResponse::getCopyId, c -> c, (a, b) -> a));
        } catch (Exception e) {
            log.error("Failed to fetch copies batch", e);
            return Map.of();
        }
    }

    @Override
    @Transactional
    public void returnLoan(Integer loanId, com.library.loan.dto.activeloan.ReturnLoanRequest request, String librarianEmail) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new RuntimeException("Loan not found"));

        if (loan.getStatus() != com.library.loan.entity.Status.ACTIVE && loan.getStatus() != com.library.loan.entity.Status.OVERDUE) {
            throw new RuntimeException("Loan is not active or overdue");
        }

        for (com.library.loan.dto.activeloan.ReturnItemRequest itemReq : request.getItems()) {
            LoanItem item = loan.getItems().stream()
                    .filter(i -> i.getLoanItemId().equals(itemReq.getLoanItemId()))
                    .findFirst()
                    .orElseThrow(() -> new RuntimeException("Loan item not found"));

            if (item.getStatus() == com.library.loan.entity.Status.RETURNED || item.getStatus() == com.library.loan.entity.Status.LOST) {
                continue; // already returned
            }

            if ("RETURNED".equals(itemReq.getStatus())) {
                item.setStatus(com.library.loan.entity.Status.RETURNED);
                java.time.LocalDateTime returnTime = java.time.LocalDateTime.now();
                item.setReturnedAt(returnTime);
                if (item.getCopyId() != null) {
                    catalogClient.updateCopyStatus(item.getCopyId(), "ACTIVE");
                }
                if (item.getDueAt() != null && item.getDueAt().isBefore(returnTime)) {
                    long overdueDays = java.time.temporal.ChronoUnit.DAYS.between(item.getDueAt(), returnTime);
                    fineClient.createFine(com.library.loan.client.FineClient.CreateFineRequest.builder()
                            .memberId(loan.getMemberId())
                            .loanItemId(item.getLoanItemId())
                            .overdueDays((int) overdueDays)
                            .build());
                }

                // Check and advance Reservation Queue if someone is waiting for this book
                if (item.getBookId() != null) {
                    java.util.List<com.library.loan.entity.Reservation> waitingList = reservationRepository
                            .findByBookIdAndStatusOrderByQueuePositionAsc(item.getBookId(), com.library.loan.entity.ReservationStatus.ACTIVE);
                    if (!waitingList.isEmpty()) {
                        com.library.loan.entity.Reservation nextReservation = waitingList.get(0);
                        nextReservation.setStatus(com.library.loan.entity.ReservationStatus.READY_FOR_PICKUP);
                        reservationRepository.save(nextReservation);

                        notificationClient.createNotification(com.library.loan.client.NotificationClient.CreateNotificationRequest.builder()
                                .memberId(nextReservation.getMemberId())
                                .type("READY_FOR_PICKUP")
                                .message("The book you reserved (Book ID: " + item.getBookId() + ") is now ready for pickup!")
                                .deduplicationKey("RESERVATION_READY_" + nextReservation.getReservationId())
                                .build());
                    }
                }
            } else if ("LOST".equals(itemReq.getStatus())) {
                item.setStatus(com.library.loan.entity.Status.LOST);
                item.setReturnedAt(java.time.LocalDateTime.now());
                if (item.getCopyId() != null) {
                    catalogClient.updateCopyStatus(item.getCopyId(), "LOST");
                }
                // Automatic compensation fine for lost book (penalty fee)
                fineClient.createFine(com.library.loan.client.FineClient.CreateFineRequest.builder()
                        .memberId(loan.getMemberId())
                        .loanItemId(item.getLoanItemId())
                        .overdueDays(30)
                        .build());
            }
        }

        boolean allCompleted = loan.getItems().stream()
                .allMatch(i -> i.getStatus() == com.library.loan.entity.Status.RETURNED || i.getStatus() == com.library.loan.entity.Status.LOST);

        if (allCompleted) {
            loan.setStatus(com.library.loan.entity.Status.COMPLETED);
        }

        loanRepository.save(loan);
    }
}
