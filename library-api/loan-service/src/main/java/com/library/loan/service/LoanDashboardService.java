package com.library.loan.service;

import com.library.loan.client.CatalogClient;
import com.library.loan.client.MemberClient;
import com.library.loan.dto.stats.*;
import com.library.loan.entity.Loan;
import com.library.loan.entity.LoanItem;
import com.library.loan.entity.Status;
import com.library.loan.repository.LoanItemRepository;
import com.library.loan.repository.LoanRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class LoanDashboardService {

    public List<com.library.loan.dto.MemberLoanStatsDto> getMemberLoanStatsBatch(List<Integer> memberIds) {
        if (memberIds == null || memberIds.isEmpty()) return List.of();
        return loanRepository.getMemberLoanStats(memberIds);
    }
    private final LoanRepository loanRepository;
    private final LoanItemRepository loanItemRepository;
    private final MemberClient memberClient;
    private final CatalogClient catalogClient;
    private final BorrowingPolicyService borrowingPolicyService;

    @Transactional(readOnly = true)
    public ActiveCountDto getActiveLoansCount() {
        return new ActiveCountDto(loanItemRepository.countByStatus(Status.ACTIVE));
    }

    @Transactional(readOnly = true)
    public ReturnedTodayDto getReturnedToday() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startOfToday = now.toLocalDate().atStartOfDay();
        LocalDateTime startOfYesterday = startOfToday.minusDays(1);
        
        long returnedToday = loanItemRepository.countByStatusAndReturnedAtBetween(Status.COMPLETED, startOfToday, now);
        long returnedYesterday = loanItemRepository.countByStatusAndReturnedAtBetween(Status.COMPLETED, startOfYesterday, startOfToday);
        
        Double percent = returnedYesterday == 0 ? (returnedToday > 0 ? 100.0 : 0.0) : ((double) (returnedToday - returnedYesterday) / returnedYesterday) * 100.0;
        
        return new ReturnedTodayDto(returnedToday, percent);
    }

    @Transactional(readOnly = true)
    public OverdueCountDto getOverdueCount() {
        return new OverdueCountDto(loanItemRepository.countByStatusAndDueAtBefore(Status.ACTIVE, LocalDateTime.now()));
    }

    @Transactional(readOnly = true)
    public PendingItemsCountDto getPendingItemsCount() {
        return new PendingItemsCountDto(loanItemRepository.countByLoan_Status(Status.PENDING));
    }

    @Transactional(readOnly = true)
    public List<BorrowingTrendDto> getBorrowingTrend(String range) {
        int days = switch (range) {
            case "30d" -> 30;
            case "90d" -> 90;
            default -> 7;
        };
        LocalDateTime start = LocalDateTime.now().minusDays(days);
        return loanItemRepository.getBorrowingTrend(start).stream()
                .map(row -> new BorrowingTrendDto(row[0].toString(), (Long) row[1]))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<MostBorrowedDto> getMostBorrowed(Pageable pageable) {
        List<Object[]> mostBorrowed = loanItemRepository.getMostBorrowed(pageable);
        List<Integer> bookIds = mostBorrowed.stream().map(row -> (Integer) row[0]).collect(Collectors.toList());

        if (bookIds.isEmpty()) return List.of();

        List<CatalogClient.BookBatchResponse> books = catalogClient.getBooksBatch(bookIds).join();
        List<CatalogClient.BookAvailabilityResponse> availability = catalogClient.getAvailability(bookIds).join();

        Map<Integer, CatalogClient.BookBatchResponse> bookMap = books.stream().collect(Collectors.toMap(CatalogClient.BookBatchResponse::getBookId, b -> b));
        Map<Integer, CatalogClient.BookAvailabilityResponse> availMap = availability.stream().collect(Collectors.toMap(CatalogClient.BookAvailabilityResponse::getBookId, a -> a));

        return mostBorrowed.stream().map(row -> {
            Integer bookId = (Integer) row[0];
            Long count = (Long) row[1];
            CatalogClient.BookBatchResponse b = bookMap.get(bookId);
            CatalogClient.BookAvailabilityResponse a = availMap.get(bookId);
            return new MostBorrowedDto(
                bookId,
                b != null ? b.getTitle() : "Unknown",
                b != null ? b.getAuthorName() : "Unknown",
                count,
                a != null ? a.getAvailableCopies() : 0L,
                a != null ? a.getTotalCopies() : 0L,
                b != null ? b.getCoverImage() : null
            );
        }).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<LoanRequestDto> getPendingRequests(Pageable pageable) {
        List<Loan> pending = loanRepository.findByStatus(Status.PENDING, pageable).getContent();
        if (pending.isEmpty()) return List.of();

        List<Integer> memberIds = pending.stream().map(Loan::getMemberId).distinct().collect(Collectors.toList());
        List<MemberClient.MemberBatchResponse> members = memberClient.getMembersBatch(memberIds).join();
        Map<Integer, String> memberNames = members.stream().collect(Collectors.toMap(MemberClient.MemberBatchResponse::getMemberId, MemberClient.MemberBatchResponse::getFullName));

        return pending.stream().map(loan -> new LoanRequestDto(
                loan.getLoanId(),
                memberNames.getOrDefault(loan.getMemberId(), "Unknown"),
                (long) loan.getItems().size(),
                loan.getCreatedAt()
        )).collect(Collectors.toList());
    }

    @Transactional
    public Loan approveLoan(Integer id) {
        Loan loan = loanRepository.findById(id).orElseThrow(() -> new RuntimeException("Loan not found"));
        if (loan.getStatus() != Status.PENDING) throw new RuntimeException("Loan is not pending");

        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        loan.setStatus(Status.ACTIVE);
        loan.setBorrowedAt(LocalDateTime.now());
        loan.setApprovedBy(username);
        loan.setApprovedAt(LocalDateTime.now());

        try {
            for (LoanItem item : loan.getItems()) {
                item.setStatus(Status.ON_LOAN);
                item.setBorrowedAt(LocalDateTime.now());
                item.setDueAt(LocalDateTime.now().plusDays(borrowingPolicyService.getActivePolicyEntity().getDefaultDurationDays()));
                catalogClient.updateCopyStatus(item.getCopyId(), "INACTIVE");
            }
        } catch (Exception e) {
            log.error("Failed to update copy status in catalog service for loan " + id, e);
            throw new RuntimeException("Compensation/failure occurred: " + e.getMessage());
        }

        return loanRepository.save(loan);
    }

    @Transactional
    public Loan rejectLoan(Integer id, String reason) {
        Loan loan = loanRepository.findById(id).orElseThrow(() -> new RuntimeException("Loan not found"));
        if (loan.getStatus() != Status.PENDING) throw new RuntimeException("Loan is not pending");

        loan.setStatus(Status.CANCELLED);
        loan.setRejectionReason(reason);

        for (LoanItem item : loan.getItems()) {
            item.setStatus(Status.CANCELLED);
            try {
                catalogClient.updateCopyStatus(item.getCopyId(), "ACTIVE");
            } catch (Exception e) {
                log.error("Failed to revert copy status in catalog service for item " + item.getLoanItemId(), e);
            }
        }

        return loanRepository.save(loan);
    }

    @Transactional(readOnly = true)
    public List<NearDueDto> getNearDue(int days) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime endDate = now.plusDays(days);
        List<LoanItem> items = loanItemRepository.findByStatusAndDueAtBetween(Status.ACTIVE, now, endDate);
        List<LoanItem> overdueItems = loanItemRepository.findByDueAtBeforeAndStatus(now, Status.ACTIVE); // to handle negative overdueDays?
        // Wait, the prompt says: "phân loại overdue vs due in Nd ở phía response... loan_items.status=ACTIVE AND due_at giữa now() và now()+days"
        // Wait, if due_at < now() it means overdue. Does near-due include overdue? 
        // "loan_items.status=ACTIVE AND due_at giữa now() và now()+days" -> This means it does NOT include overdue.
        // But then it says "Phân loại overdue vs due in Nd ở phía response ... overdueDays âm nếu chưa đến hạn".
        // Let's just fetch all ACTIVE items and sort/filter manually, or fetch both.
        // For simplicity, let's just fetch all ACTIVE items that are either overdue OR near due.
        List<LoanItem> allRelevant = loanItemRepository.findAll().stream()
            .filter(i -> i.getStatus() == Status.ACTIVE)
            .filter(i -> i.getDueAt().isBefore(endDate))
            .collect(Collectors.toList());

        if (allRelevant.isEmpty()) return List.of();

        List<Integer> memberIds = allRelevant.stream().map(i -> i.getLoan().getMemberId()).distinct().collect(Collectors.toList());
        List<MemberClient.MemberBatchResponse> members = memberClient.getMembersBatch(memberIds).join();
        Map<Integer, String> memberNames = members.stream().collect(Collectors.toMap(MemberClient.MemberBatchResponse::getMemberId, MemberClient.MemberBatchResponse::getFullName));
        
        List<Integer> bookIds = allRelevant.stream().map(LoanItem::getBookId).distinct().collect(Collectors.toList());
        List<CatalogClient.BookBatchResponse> books = catalogClient.getBooksBatch(bookIds).join();
        Map<Integer, String> bookTitles = books.stream().collect(Collectors.toMap(CatalogClient.BookBatchResponse::getBookId, CatalogClient.BookBatchResponse::getTitle));

        return allRelevant.stream().map(item -> {
            long daysDiff = java.time.Duration.between(now, item.getDueAt()).toDays();
            // If due in the future, duration is positive -> overdueDays should be negative
            long overdueDays = java.time.Duration.between(item.getDueAt(), now).toDays();
            return new NearDueDto(
                memberNames.getOrDefault(item.getLoan().getMemberId(), "Unknown"),
                bookTitles.getOrDefault(item.getBookId(), "Unknown"),
                item.getDueAt(),
                overdueDays
            );
        }).collect(Collectors.toList());
    }
}
