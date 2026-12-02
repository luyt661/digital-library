package com.library.loan.service;

import com.library.loan.dto.activeloan.ActiveLoanDetailResponse;
import com.library.loan.dto.returnedloan.ReturnedLoanResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ReturnedLoansService {
    Page<ReturnedLoanResponse> getReturnedLoansList(String keyword, Integer categoryId, Integer authorId, Integer publisherId, Pageable pageable);
    ActiveLoanDetailResponse getReturnedLoanDetail(Integer loanId);
}
