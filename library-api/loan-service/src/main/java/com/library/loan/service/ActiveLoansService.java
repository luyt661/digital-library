package com.library.loan.service;

import com.library.loan.dto.activeloan.ActiveLoanResponse;
import com.library.loan.dto.activeloan.ActiveLoanDetailResponse;
import com.library.loan.dto.activeloan.ActiveLoansStatsResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ActiveLoansService {
    ActiveLoansStatsResponse getStatistics();
    Page<ActiveLoanResponse> getActiveLoansList(String keyword, String loanStatusFilter, String dueDateFilter, Integer categoryId, Integer authorId, Integer publisherId, Pageable pageable);
    ActiveLoanDetailResponse getActiveLoanDetail(Integer loanId);
    void returnLoan(Integer loanId, com.library.loan.dto.activeloan.ReturnLoanRequest request, String librarianEmail);
}
