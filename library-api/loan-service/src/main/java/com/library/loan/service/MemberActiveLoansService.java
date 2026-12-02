package com.library.loan.service;

import com.library.loan.dto.activeloan.MemberLoanResponse;
import com.library.loan.dto.activeloan.MemberActiveLoansSummaryResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import com.library.loan.entity.Loan;
import com.library.loan.dto.borrowrequest.RenewBorrowResponse;

public interface MemberActiveLoansService {
    Page<MemberLoanResponse> getActiveLoans(Integer memberId, Pageable pageable);
    MemberActiveLoansSummaryResponse getSummary(Integer memberId);
    MemberLoanResponse getLoanDetail(Integer memberId, Integer loanId);
    RenewBorrowResponse renewBorrowRequest(Integer memberId, Integer borrowRequestId);
    void cancelBorrowRequest(Integer memberId, Integer borrowRequestId);
    List<MemberLoanResponse> buildLoanDtosGeneric(List<Loan> loans);
}
