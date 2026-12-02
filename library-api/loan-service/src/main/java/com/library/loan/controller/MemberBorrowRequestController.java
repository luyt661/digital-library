package com.library.loan.controller;

import com.library.loan.dto.borrowrequest.RenewBorrowResponse;
import com.library.loan.service.MemberActiveLoansService;
import io.jsonwebtoken.Claims;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/loans/member/borrow-requests")
@RequiredArgsConstructor
public class MemberBorrowRequestController {

    private final MemberActiveLoansService memberActiveLoansService;

    @PostMapping("/{borrowRequestId}/renew")
    @PreAuthorize("hasRole('MEMBER')")
    public RenewBorrowResponse renewBorrowRequest(
            @PathVariable Integer borrowRequestId,
            Authentication authentication) {
        
        Integer memberId = extractMemberId(authentication);
        return memberActiveLoansService.renewBorrowRequest(memberId, borrowRequestId);
    }

    @PostMapping("/{borrowRequestId}/cancel")
    @PreAuthorize("hasRole('MEMBER')")
    public org.springframework.http.ResponseEntity<Void> cancelBorrowRequest(
            @PathVariable Integer borrowRequestId,
            Authentication authentication) {
        Integer memberId = extractMemberId(authentication);
        memberActiveLoansService.cancelBorrowRequest(memberId, borrowRequestId);
        return org.springframework.http.ResponseEntity.ok().build();
    }

    private Integer extractMemberId(Authentication authentication) {
        if (authentication != null && authentication.getDetails() instanceof Claims claims) {
            Integer memberId = claims.get("memberId", Integer.class);
            if (memberId != null) {
                return memberId;
            }
        }
        throw new RuntimeException("Unauthorized: memberId not found in token");
    }
}
