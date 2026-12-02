package com.library.loan.controller;

import com.library.loan.dto.stats.*;
import com.library.loan.service.LoanDashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/loans")
@RequiredArgsConstructor
public class LoanDashboardController {

    private final LoanDashboardService dashboardService;

    @GetMapping("/stats/active-count")
    public ActiveCountDto getActiveCount() {
        return dashboardService.getActiveLoansCount();
    }

    @GetMapping("/stats/members-batch")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public List<com.library.loan.dto.MemberLoanStatsDto> getMemberLoanStatsBatch(@RequestParam List<Integer> memberIds) {
        return dashboardService.getMemberLoanStatsBatch(memberIds);
    }

    @GetMapping("/stats/returned-today")
    public ReturnedTodayDto getReturnedToday() {
        return dashboardService.getReturnedToday();
    }

    @GetMapping("/stats/overdue-count")
    public OverdueCountDto getOverdueCount() {
        return dashboardService.getOverdueCount();
    }

    @GetMapping("/stats/pending-items-count")
    public PendingItemsCountDto getPendingItemsCount() {
        return dashboardService.getPendingItemsCount();
    }

    @GetMapping("/stats/borrowing-trend")
    public List<BorrowingTrendDto> getBorrowingTrend(@RequestParam(defaultValue = "7d") String range) {
        return dashboardService.getBorrowingTrend(range);
    }

    @GetMapping("/most-borrowed")
    public List<MostBorrowedDto> getMostBorrowed(Pageable pageable) {
        return dashboardService.getMostBorrowed(pageable);
    }

    @GetMapping("/requests")
    public List<LoanRequestDto> getRequests(Pageable pageable) {
        return dashboardService.getPendingRequests(pageable);
    }

    @PatchMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public com.library.loan.entity.Loan approveLoan(@PathVariable Integer id) {
        return dashboardService.approveLoan(id);
    }

    @PatchMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public com.library.loan.entity.Loan rejectLoan(@PathVariable Integer id, @RequestBody RejectRequestDto dto) {
        return dashboardService.rejectLoan(id, dto.getReason());
    }

    @GetMapping("/near-due")
    public List<NearDueDto> getNearDue(@RequestParam(defaultValue = "3") int days) {
        return dashboardService.getNearDue(days);
    }
}
