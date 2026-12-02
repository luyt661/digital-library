package com.library.loan.service.impl;

import com.library.loan.client.CatalogClient;
import com.library.loan.client.FineClient;
import com.library.loan.dto.activeloan.MemberActiveLoanDetailResponse;
import com.library.loan.dto.activeloan.MemberLoanResponse;
import com.library.loan.dto.activeloan.MemberLoanBookResponse;
import com.library.loan.dto.activeloan.MemberActiveLoansSummaryResponse;
import com.library.loan.dto.borrowrequest.RenewBorrowResponse;
import com.library.loan.entity.Loan;
import com.library.loan.entity.LoanItem;
import com.library.loan.entity.ReservationStatus;
import com.library.loan.entity.Status;
import com.library.loan.repository.LoanItemRepository;
import com.library.loan.repository.LoanRepository;
import com.library.loan.repository.ReservationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import com.library.loan.service.BorrowingPolicyService;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class MemberActiveLoansServiceImpl implements com.library.loan.service.MemberActiveLoansService {

    private final LoanItemRepository loanItemRepository;
    private final LoanRepository loanRepository;
    private final ReservationRepository reservationRepository;
    private final CatalogClient catalogClient;
    private final FineClient fineClient;
    private final BorrowingPolicyService borrowingPolicyService;

    @Transactional(readOnly = true)
    public Page<MemberLoanResponse> getActiveLoans(Integer memberId, Pageable pageable) {
        Page<Loan> page = loanRepository.findByMemberIdAndStatusIn(
                memberId, List.of(Status.PENDING, Status.APPROVED, Status.ACTIVE, Status.OVERDUE, Status.ON_LOAN), pageable);

        if (page.isEmpty()) {
            return new PageImpl<>(List.of(), pageable, 0);
        }

        List<MemberLoanResponse> dtos = buildLoanDtos(page.getContent());
        return new PageImpl<>(dtos, pageable, page.getTotalElements());
    }

    @Transactional(readOnly = true)
    public MemberActiveLoansSummaryResponse getSummary(Integer memberId) {
        List<Loan> allLoans = loanRepository.findByMemberId(memberId);
        int activeLoans = (int) allLoans.stream()
                .filter(l -> l.getStatus() == Status.PENDING || l.getStatus() == Status.APPROVED || l.getStatus() == Status.ACTIVE || l.getStatus() == Status.ON_LOAN || l.getStatus() == Status.OVERDUE)
                .count();
        int borrowHistoryCount = allLoans.size();

        int activeReservations = (int) reservationRepository.findByMemberIdOrderByCreatedAtDesc(memberId).stream()
                .filter(r -> r.getStatus() == ReservationStatus.ACTIVE)
                .count();

        List<LoanItem> activeItems = loanItemRepository.findActiveByMemberId(
                memberId, List.of(Status.ON_LOAN, Status.OVERDUE, Status.RETURNED, Status.LOST));
        
        List<FineClient.CalculateFineBatchRequest.LoanItemOverdueDto> overdueRequests = new java.util.ArrayList<>();
        LocalDateTime now = LocalDateTime.now();

        for (LoanItem item : activeItems) {
            LocalDateTime endTime = item.getReturnedAt() != null ? item.getReturnedAt() : now;
            if (item.getDueAt() != null && item.getDueAt().isBefore(endTime)) {
                long days = ChronoUnit.DAYS.between(item.getDueAt(), endTime);
                overdueRequests.add(new FineClient.CalculateFineBatchRequest.LoanItemOverdueDto(item.getLoanItemId(), (int) days, memberId));
            } else if (item.getStatus() == Status.LOST || item.getStatus() == Status.OVERDUE) {
                overdueRequests.add(new FineClient.CalculateFineBatchRequest.LoanItemOverdueDto(item.getLoanItemId(), 0, memberId));
            }
        }

        BigDecimal outstandingFine = BigDecimal.ZERO;
        if (!overdueRequests.isEmpty()) {
            FineClient.CalculateFineBatchResponse fineResponse = fineClient.calculateFineBatch(
                    new FineClient.CalculateFineBatchRequest(overdueRequests));
            if (fineResponse != null && fineResponse.getResults() != null) {
                for (FineClient.CalculateFineBatchResponse.FineCalculationResult res : fineResponse.getResults()) {
                    if (res.getFineAmount() != null) {
                        if (!"COMPLETED".equals(res.getFineStatus())) {
                            outstandingFine = outstandingFine.add(res.getFineAmount());
                        }
                    }
                }
            }
        }

        return MemberActiveLoansSummaryResponse.builder()
                .activeLoans(activeLoans)
                .activeReservations(activeReservations)
                .borrowHistoryCount(borrowHistoryCount)
                .outstandingFine(outstandingFine)
                .build();
    }

    @Transactional(readOnly = true)
    public MemberLoanResponse getLoanDetail(Integer memberId, Integer loanId) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new RuntimeException("Loan not found"));
        
        if (!loan.getMemberId().equals(memberId)) {
            throw new RuntimeException("Loan does not belong to the member");
        }
        
        List<MemberLoanResponse> dtos = buildLoanDtos(List.of(loan));
        if (dtos.isEmpty()) {
            throw new RuntimeException("Could not build loan details");
        }
        return dtos.get(0);
    }

    @Transactional
    public RenewBorrowResponse renewBorrowRequest(Integer memberId, Integer loanId) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Borrow Request not found"));

        if (!loan.getMemberId().equals(memberId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Borrow request does not belong to member");
        }

        if (loan.getStatus() != Status.ACTIVE && loan.getStatus() != Status.ON_LOAN) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Borrow request is not active");
        }

        if (!borrowingPolicyService.getActivePolicyEntity().getAllowBookRenewal()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Renewals are disabled by policy");
        }

        if (loan.getRenewCount() != null && loan.getRenewCount() >= borrowingPolicyService.getActivePolicyEntity().getMaxRenewals()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "MAX_RENEW_REACHED");
        }

        if (loan.getItems() == null || loan.getItems().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Borrow request has no items");
        }

        List<Integer> bookIds = java.util.Optional.ofNullable(loan.getItems()).orElse(java.util.Collections.emptyList()).stream().map(LoanItem::getBookId).collect(Collectors.toList());
        List<Integer> reservedBooks = reservationRepository.findBookIdsWithPendingReservations(bookIds, ReservationStatus.ACTIVE);
        if (!reservedBooks.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "BOOK_RESERVED");
        }

        LocalDateTime currentDueDate = java.util.Optional.ofNullable(loan.getItems()).orElse(java.util.Collections.emptyList()).stream()
                .map(LoanItem::getDueAt)
                .filter(java.util.Objects::nonNull)
                .min(LocalDateTime::compareTo)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "No items with due date found"));

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime windowStart = currentDueDate.minusDays(3);

        if (now.isBefore(windowStart)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "TOO_EARLY_TO_RENEW");
        }

        if (now.isAfter(currentDueDate)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "LOAN_OVERDUE");
        }

        loan.setRenewCount(loan.getRenewCount() == null ? 1 : loan.getRenewCount() + 1);
        loan.setLastRenewedAt(now);

        int duration = borrowingPolicyService.getActivePolicyEntity().getDefaultDurationDays();
        LocalDateTime newDueDate = currentDueDate.plusDays(duration);
        for (LoanItem item : loan.getItems()) {
            if (item.getDueAt() != null) {
                item.setDueAt(item.getDueAt().plusDays(duration));
            }
        }

        loanRepository.save(loan);

        return RenewBorrowResponse.builder()
                .borrowRequestId(loanId)
                .renewCount(loan.getRenewCount())
                .oldDueDate(currentDueDate)
                .newDueDate(newDueDate)
                .remainingRenewals(borrowingPolicyService.getActivePolicyEntity().getMaxRenewals() - loan.getRenewCount())
                .build();
    }

    @Transactional
    public void cancelBorrowRequest(Integer memberId, Integer loanId) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Borrow Request not found"));

        if (!loan.getMemberId().equals(memberId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Borrow request does not belong to member");
        }

        if (loan.getStatus() != Status.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only pending borrow requests can be cancelled");
        }

        loan.setStatus(Status.CANCELLED);
        if (loan.getItems() != null) {
            for (LoanItem item : loan.getItems()) {
                item.setStatus(Status.CANCELLED);
                if (item.getCopyId() != null) {
                    try {
                        catalogClient.updateCopyStatus(item.getCopyId(), "ACTIVE");
                    } catch (Exception e) {
                        log.warn("Failed to release copy status for copyId {}", item.getCopyId(), e);
                    }
                }
            }
        }
        loanRepository.save(loan);
    }

    public List<MemberLoanResponse> buildLoanDtosGeneric(List<Loan> loans) { return buildLoanDtos(loans, false); }

    public List<MemberLoanResponse> buildLoanDtos(List<Loan> loans) { return buildLoanDtos(loans, true); }

    private List<MemberLoanResponse> buildLoanDtos(List<Loan> loans, boolean filterActive) {
        if (loans.isEmpty()) return List.of();

        List<LoanItem> allItems = loans.stream()
                .flatMap(l -> java.util.Optional.ofNullable(l.getItems()).orElse(java.util.Collections.emptyList()).stream())
                .filter(item -> !filterActive || item.getStatus() == Status.PENDING || item.getStatus() == Status.APPROVED || item.getStatus() == Status.ACTIVE || item.getStatus() == Status.ON_LOAN || item.getStatus() == Status.OVERDUE)
                .collect(Collectors.toList());

        List<Integer> bookIds = allItems.stream().map(LoanItem::getBookId).distinct().collect(Collectors.toList());
        List<Integer> copyIds = allItems.stream().map(LoanItem::getCopyId).filter(id -> id != null).distinct().collect(Collectors.toList());

        Map<Integer, CatalogClient.BookBatchResponse> bookMap = fetchBooksMap(bookIds);
        Map<Integer, CatalogClient.BookCopyDetailResponse> copyMap = fetchCopiesMap(copyIds);
        List<Integer> booksWithReservations = reservationRepository.findBookIdsWithPendingReservations(bookIds, ReservationStatus.ACTIVE);

        List<FineClient.CalculateFineBatchRequest.LoanItemOverdueDto> overdueRequests = new java.util.ArrayList<>();
        LocalDateTime now = LocalDateTime.now();

        for (LoanItem item : allItems) {
            LocalDateTime endTime = item.getReturnedAt() != null ? item.getReturnedAt() : now;
            Integer itemMemberId = item.getLoan() != null ? item.getLoan().getMemberId() : null;
            if (item.getDueAt() != null && item.getDueAt().isBefore(endTime)) {
                long days = ChronoUnit.DAYS.between(item.getDueAt(), endTime);
                overdueRequests.add(new FineClient.CalculateFineBatchRequest.LoanItemOverdueDto(item.getLoanItemId(), (int) days, itemMemberId));
            } else if (item.getStatus() == Status.LOST || item.getStatus() == Status.OVERDUE) {
                overdueRequests.add(new FineClient.CalculateFineBatchRequest.LoanItemOverdueDto(item.getLoanItemId(), 0, itemMemberId));
            }
        }

        Map<Integer, FineClient.CalculateFineBatchResponse.FineCalculationResult> fineMap = new java.util.HashMap<>();
        if (!overdueRequests.isEmpty()) {
            FineClient.CalculateFineBatchResponse fineResponse = fineClient.calculateFineBatch(
                    new FineClient.CalculateFineBatchRequest(overdueRequests));
            if (fineResponse != null && fineResponse.getResults() != null) {
                fineResponse.getResults().forEach(r -> fineMap.put(r.getLoanItemId(), r));
            }
        }

        return loans.stream().map(loan -> {
            List<LoanItem> loanItems = java.util.Optional.ofNullable(loan.getItems()).orElse(java.util.Collections.emptyList()).stream()
                .filter(item -> !filterActive || item.getStatus() == Status.PENDING || item.getStatus() == Status.APPROVED || item.getStatus() == Status.ACTIVE || item.getStatus() == Status.ON_LOAN || item.getStatus() == Status.OVERDUE)
                .collect(Collectors.toList());
                
            BigDecimal totalFine = BigDecimal.ZERO;
            int maxRemainingDays = 9999;
            boolean anyOverdue = false;
            boolean anyReserved = false;
            boolean anyLost = false;
            boolean hasPhysical = false;
            boolean hasDigital = false;
            LocalDateTime firstBorrowDate = null;
            LocalDateTime firstDueDate = null;

            List<MemberLoanBookResponse> bookDtos = new java.util.ArrayList<>();

            for (LoanItem item : loanItems) {
                CatalogClient.BookBatchResponse book = bookMap.get(item.getBookId());
                CatalogClient.BookCopyDetailResponse copy = item.getCopyId() != null ? copyMap.get(item.getCopyId()) : null;
                
                FineClient.CalculateFineBatchResponse.FineCalculationResult fineResult = fineMap.get(item.getLoanItemId());
                BigDecimal itemFine = fineResult != null && fineResult.getFineAmount() != null ? fineResult.getFineAmount() : BigDecimal.ZERO;
                String fineStatus = fineResult != null ? fineResult.getFineStatus() : null;
                
                if (!"COMPLETED".equals(fineStatus)) {
                    totalFine = totalFine.add(itemFine);
                }
                
                boolean isReserved = booksWithReservations.contains(item.getBookId());
                if (isReserved) anyReserved = true;

                String itemFormat = item.getBookType() != null
                        ? item.getBookType().name()
                        : (book != null && book.getBookType() != null ? book.getBookType() : "PHYSICAL");
                if ("DIGITAL".equalsIgnoreCase(itemFormat)) {
                    hasDigital = true;
                } else {
                    hasPhysical = true;
                }

                int overdueDays = 0;
                String itemStatus = "Borrowed";
                if (item.getStatus() == Status.RETURNED) {
                    itemStatus = "RETURNED";
                } else if (item.getStatus() == Status.LOST) {
                    itemStatus = "LOST";
                    anyLost = true;
                } else if (item.getStatus() == Status.CANCELLED) {
                    itemStatus = "CANCELLED";
                } else if (item.getStatus() == Status.REJECTED) {
                    itemStatus = "REJECTED";
                } else if (item.getDueAt() != null) {
                    if (firstDueDate == null || item.getDueAt().isBefore(firstDueDate)) {
                        firstDueDate = item.getDueAt();
                    }
                    if (item.getDueAt().isBefore(now)) {
                        overdueDays = (int) ChronoUnit.DAYS.between(item.getDueAt(), now);
                        itemStatus = "Overdue";
                        anyOverdue = true;
                    } else {
                        int remaining = (int) ChronoUnit.DAYS.between(now, item.getDueAt());
                        if (remaining <= 2) itemStatus = "Due Soon";
                        if (remaining < maxRemainingDays) maxRemainingDays = remaining;
                    }
                }
                if (item.getDueAt() != null && firstDueDate == null) {
                    firstDueDate = item.getDueAt();
                }
                if (item.getBorrowedAt() != null) {
                    if (firstBorrowDate == null || item.getBorrowedAt().isBefore(firstBorrowDate)) {
                        firstBorrowDate = item.getBorrowedAt();
                    }
                }

                bookDtos.add(MemberLoanBookResponse.builder()
                        .loanItemId(item.getLoanItemId())
                        .bookId(item.getBookId())
                        .copyId(item.getCopyId())
                        .barcode(copy != null ? copy.getBarcode() : null)
                        .title(book != null ? book.getTitle() : "Unknown Title")
                        .author(book != null ? book.getAuthorName() : "Unknown Author")
                        .isbn(book != null ? book.getIsbn() : null)
                        .coverImage(book != null ? book.getCoverImage() : null)
                        .borrowedAt(item.getBorrowedAt())
                        .dueAt(item.getDueAt())
                        .returnedAt(item.getReturnedAt())
                        .format(itemFormat)
                        .status(itemStatus)
                        .fineAmount(itemFine)
                        .fineStatus(fineStatus)
                        .build());
            }

            int finalRemainingDays = 0;
            if (anyOverdue) {
                if (firstDueDate != null) finalRemainingDays = -(int) ChronoUnit.DAYS.between(firstDueDate, now);
            } else {
                if (maxRemainingDays != 9999) finalRemainingDays = maxRemainingDays;
            }

            int renewCount = loan.getRenewCount() != null ? loan.getRenewCount() : 0;
            boolean overLimit = renewCount >= borrowingPolicyService.getActivePolicyEntity().getMaxRenewals();
            boolean withinWindow = finalRemainingDays <= 3 && finalRemainingDays >= 0;

            boolean canRenew = !anyOverdue && !overLimit && withinWindow;
            String renewDisabledReason = null;
            if (anyOverdue) renewDisabledReason = "Loan is overdue.";
            else if (anyReserved) renewDisabledReason = "Another member has reserved a book in this loan.";
            else if (overLimit) renewDisabledReason = "Maximum renew limit reached.";
            else if (!withinWindow) renewDisabledReason = "Renewal is only available within 3 days before the due date.";

            String loanStatus = anyOverdue ? "Overdue" : (finalRemainingDays <= 2 && loan.getStatus() == Status.ACTIVE ? "Due Soon" : "Active");
            if (loan.getStatus() == Status.COMPLETED || loan.getStatus() == Status.RETURNED) {
                loanStatus = anyLost ? "LOST" : "RETURNED";
            } else if (loan.getStatus() == Status.CANCELLED) {
                loanStatus = "CANCELLED";
            } else if (loan.getStatus() == Status.REJECTED) {
                loanStatus = "REJECTED";
            } else if (loan.getStatus() == Status.APPROVED) {
                loanStatus = "Approved";
            } else if (loan.getStatus() == Status.PENDING) {
                loanStatus = "Pending";
            } else if (loan.getStatus() == Status.ON_LOAN) {
                loanStatus = anyOverdue ? "Overdue" : (finalRemainingDays <= 2 ? "Due Soon" : "Active");
            }

            String borrowType = (hasPhysical && hasDigital) ? "Mixed" : (hasDigital ? "Digital" : "Physical");

            return MemberLoanResponse.builder()
                    .id(loan.getLoanId())
                    .loanCode("LN-" + loan.getLoanId())
                    .createdAt(loan.getCreatedAt())
                    .borrowDate(firstBorrowDate != null ? firstBorrowDate : loan.getCreatedAt())
                    .dueDate(firstDueDate)
                    .remainingDays(finalRemainingDays)
                    .renewalCount(renewCount)
                    .maxRenewalCount(borrowingPolicyService.getActivePolicyEntity().getMaxRenewals())
                    .fineAmount(totalFine)
                    .status(loanStatus)
                    .borrowType(borrowType)
                    .canRenew(canRenew)
                    .renewDisabledReason(renewDisabledReason)
                    .books(bookDtos)
                    .summary(MemberLoanResponse.LoanSummary.builder()
                        .totalBooks(loan.getItems() != null ? loan.getItems().size() : 0)
                        .returned(loan.getItems() != null ? (int) loan.getItems().stream().filter(i -> i.getStatus() == Status.RETURNED).count() : 0)
                        .borrowing(loan.getItems() != null ? (int) loan.getItems().stream().filter(i -> i.getStatus() == Status.ON_LOAN || i.getStatus() == Status.ACTIVE).count() : 0)
                        .overdue(loan.getItems() != null ? (int) loan.getItems().stream().filter(i -> i.getStatus() == Status.OVERDUE || (i.getReturnedAt() == null && i.getDueAt() != null && i.getDueAt().isBefore(now))).count() : 0)
                        .outstandingFine(totalFine)
                        .build())
                    .build();
        }).collect(Collectors.toList());
    }

    private List<MemberActiveLoanDetailResponse> buildDtos(List<LoanItem> items) {
        List<Integer> bookIds = items.stream().map(LoanItem::getBookId).distinct().collect(Collectors.toList());
        List<Integer> copyIds = items.stream().map(LoanItem::getCopyId).filter(id -> id != null).distinct().collect(Collectors.toList());

        Map<Integer, CatalogClient.BookBatchResponse> bookMap = fetchBooksMap(bookIds);
        Map<Integer, CatalogClient.BookCopyDetailResponse> copyMap = fetchCopiesMap(copyIds);

        List<Integer> booksWithReservations = reservationRepository.findBookIdsWithPendingReservations(bookIds, ReservationStatus.ACTIVE);

        List<FineClient.CalculateFineBatchRequest.LoanItemOverdueDto> overdueRequests = new java.util.ArrayList<>();
        LocalDateTime now = LocalDateTime.now();

        for (LoanItem item : items) {
            LocalDateTime endTime = item.getReturnedAt() != null ? item.getReturnedAt() : now;
            if (item.getDueAt() != null && item.getDueAt().isBefore(endTime)) {
                long days = ChronoUnit.DAYS.between(item.getDueAt(), endTime);
                overdueRequests.add(new FineClient.CalculateFineBatchRequest.LoanItemOverdueDto(item.getLoanItemId(), (int) days));
            }
        }

        Map<Integer, FineClient.CalculateFineBatchResponse.FineCalculationResult> fineMap = new java.util.HashMap<>();
        if (!overdueRequests.isEmpty()) {
            FineClient.CalculateFineBatchResponse fineResponse = fineClient.calculateFineBatch(
                    new FineClient.CalculateFineBatchRequest(overdueRequests));
            if (fineResponse != null && fineResponse.getResults() != null) {
                fineResponse.getResults().forEach(r -> fineMap.put(r.getLoanItemId(), r));
            }
        }

        return items.stream().map(item -> {
            CatalogClient.BookBatchResponse book = bookMap.get(item.getBookId());
            CatalogClient.BookCopyDetailResponse copy = item.getCopyId() != null ? copyMap.get(item.getCopyId()) : null;

            int totalLoanDays = 0;
            int elapsedDays = 0;
            int remainingDays = 0;
            int overdueDays = 0;
            String computedStatus = item.getStatus().name();

            if (item.getBorrowedAt() != null && item.getDueAt() != null) {
                totalLoanDays = (int) ChronoUnit.DAYS.between(item.getBorrowedAt(), item.getDueAt());
                if (item.getDueAt().isBefore(now)) {
                    overdueDays = (int) ChronoUnit.DAYS.between(item.getDueAt(), now);
                    remainingDays = -overdueDays;
                    elapsedDays = totalLoanDays + overdueDays;
                    computedStatus = "Overdue";
                } else {
                    remainingDays = (int) ChronoUnit.DAYS.between(now, item.getDueAt());
                    elapsedDays = (int) ChronoUnit.DAYS.between(item.getBorrowedAt(), now);
                    if (remainingDays <= 2) {
                        computedStatus = "Due Soon";
                    } else {
                        computedStatus = "Borrowed";
                    }
                }
            }

            boolean isOverdue = overdueDays > 0;
            boolean isReserved = booksWithReservations.contains(item.getBookId());
            boolean overLimit = item.getLoan().getRenewCount() != null && item.getLoan().getRenewCount() >= borrowingPolicyService.getActivePolicyEntity().getMaxRenewals();
            boolean withinWindow = remainingDays <= 3 && remainingDays >= 0;
            
            boolean canRenew = !isOverdue && !isReserved && !overLimit && withinWindow;
            String renewDisabledReason = null;
            if (isOverdue) renewDisabledReason = "Loan is overdue.";
            else if (isReserved) renewDisabledReason = "Another member has reserved this book.";
            else if (overLimit) renewDisabledReason = "Maximum renew limit reached.";
            else if (!withinWindow) renewDisabledReason = "Renewal is only available within 3 days before the due date.";

            FineClient.CalculateFineBatchResponse.FineCalculationResult fineResult = fineMap.get(item.getLoanItemId());
            BigDecimal itemFine = fineResult != null && fineResult.getFineAmount() != null ? fineResult.getFineAmount() : BigDecimal.ZERO;
            String fineStatus = fineResult != null ? fineResult.getFineStatus() : null;

            return MemberActiveLoanDetailResponse.builder()
                    .loanId(item.getLoan().getLoanId())
                    .loanItemId(item.getLoanItemId())
                    .bookId(item.getBookId())
                    .copyId(item.getCopyId())
                    .bookTitle(book != null ? book.getTitle() : "Unknown Title")
                    .isbn(book != null ? book.getIsbn() : null)
                    .coverImage(book != null ? book.getCoverImage() : null)
                    .author(book != null ? book.getAuthorName() : "Unknown Author")
                    .category(book != null ? book.getCategoryName() : "Unknown Category")
                    .barcode(copy != null ? copy.getBarcode() : null)
                    .shelfCode(copy != null ? copy.getShelfCode() : null)
                    .borrowedAt(item.getBorrowedAt())
                    .dueAt(item.getDueAt())
                    .elapsedDays(elapsedDays)
                    .totalLoanDays(totalLoanDays)
                    .remainingDays(remainingDays)
                    .overdueDays(overdueDays)
                    .fineAmount(itemFine)
                    .fineStatus(fineStatus)
                    .loanStatus(computedStatus)
                    .canRenew(canRenew)
                    .renewDisabledReason(renewDisabledReason)
                    .renewCount(item.getLoan().getRenewCount() != null ? item.getLoan().getRenewCount() : 0)
                    .build();
        }).collect(Collectors.toList());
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
}
