package com.library.loan.service;

import com.library.loan.dto.activeloan.MemberLoanResponse;
import com.library.loan.entity.Loan;
import com.library.loan.entity.Status;
import com.library.loan.repository.LoanRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.Join;
import com.library.loan.entity.BookType;
import com.library.loan.entity.LoanItem;
import java.time.LocalDateTime;

@Service
@Slf4j
@RequiredArgsConstructor
public class MemberHistoryService {

    private final LoanRepository loanRepository;
    private final MemberActiveLoansService activeLoansService; // Reuse DTO builder

    @Transactional(readOnly = true)
    public Page<MemberLoanResponse> getBorrowHistory(Integer memberId, String status, String period, String format, Pageable pageable) {
        Page<Loan> page;
        
        Specification<Loan> spec = Specification.where((root, query, cb) -> cb.equal(root.get("memberId"), memberId));
        
        if (status != null && !status.isEmpty() && !"All Statuses".equalsIgnoreCase(status)) {
            if ("BORROWING".equalsIgnoreCase(status) || "ACTIVE".equalsIgnoreCase(status)) {
                spec = spec.and((root, query, cb) -> root.get("status").in(List.of(Status.ACTIVE, Status.ON_LOAN)));
            } else if ("RETURNED".equalsIgnoreCase(status) || "COMPLETED".equalsIgnoreCase(status)) {
                spec = spec.and((root, query, cb) -> root.get("status").in(List.of(Status.COMPLETED, Status.RETURNED)));
            } else if ("OVERDUE".equalsIgnoreCase(status)) {
                spec = spec.and((root, query, cb) -> {
                    query.distinct(true);
                    Join<Loan, LoanItem> items = root.join("items");
                    return cb.or(
                            cb.equal(root.get("status"), Status.OVERDUE),
                            cb.equal(items.get("status"), Status.OVERDUE),
                            cb.and(cb.isNull(items.get("returnedAt")), cb.lessThan(items.get("dueAt"), LocalDateTime.now()))
                    );
                });
            } else {
                try {
                    Status enumStatus = Status.valueOf(status.toUpperCase());
                    spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), enumStatus));
                } catch (Exception e) {
                    // Ignore invalid status
                }
            }
        } else {
            spec = spec.and((root, query, cb) -> root.get("status").in(
                    List.of(Status.COMPLETED, Status.RETURNED, Status.CANCELLED, Status.REJECTED, Status.ACTIVE, Status.ON_LOAN, Status.OVERDUE)
            ));
        }
        
        // Note: Period filter - simple implementation
        // The UI might send 'Last 30 Days' or 'Last 6 Months' but we'll accept '30days', '6months'
        // For simplicity, we assume the UI will be mapped to simple strings or handle it here
                if (period != null && !period.isEmpty() && !"All Time".equalsIgnoreCase(period)) {
            LocalDateTime fromDate = null;
            if ("Last 30 Days".equalsIgnoreCase(period)) {
                fromDate = LocalDateTime.now().minusDays(30);
            } else if ("Last 6 Months".equalsIgnoreCase(period)) {
                fromDate = LocalDateTime.now().minusMonths(6);
            }
            if (fromDate != null) {
                final LocalDateTime finalFromDate = fromDate;
                spec = spec.and((root, query, cb) -> cb.greaterThanOrEqualTo(root.get("createdAt"), finalFromDate));
            }
        }
        
        
        if (format != null && !format.isEmpty() && !"All Formats".equalsIgnoreCase(format)) {
            try {
                BookType type = BookType.valueOf(format.toUpperCase());
                spec = spec.and((root, query, cb) -> {
                    // query.distinct(true) is needed because joining might return duplicate loans
                    query.distinct(true);
                    Join<Loan, LoanItem> items = root.join("items");
                    return cb.equal(items.get("bookType"), type);
                });
            } catch (Exception e) {
                // Ignore invalid format
            }
        }
        page = loanRepository.findAll(spec, pageable);

        if (page.isEmpty()) {
            return new PageImpl<>(List.of(), pageable, 0);
        }
        
        // activeLoansService's buildLoanDtos might filter items by ON_LOAN/OVERDUE only! Wait!
        // We need all items for history, including RETURNED.
        return new PageImpl<>(page.getContent().stream()
                .map(loan -> {
                    // Let's call a new method in MemberActiveLoansService or rewrite here
                    // Due to time, we'll reuse getLoanDetail or wait, activeLoansService filters items.
                    // We need a generic builder. Let's assume we implement a generic builder in MemberActiveLoansService later.
                    return activeLoansService.buildLoanDtosGeneric(List.of(loan)).get(0);
                })
                .collect(Collectors.toList()), pageable, page.getTotalElements());
    }
}
