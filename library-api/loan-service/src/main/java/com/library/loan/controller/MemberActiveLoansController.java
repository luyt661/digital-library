package com.library.loan.controller;

import com.library.loan.dto.activeloan.MemberLoanResponse;
import com.library.loan.dto.activeloan.MemberActiveLoansSummaryResponse;
import com.library.loan.service.MemberActiveLoansService;
import io.jsonwebtoken.Claims;
import lombok.RequiredArgsConstructor;
import com.library.loan.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/loans/member/active-loans")
@RequiredArgsConstructor
@Tag(name = "Member Active Loans", description = "Endpoints for members to view their own active loans")
public class MemberActiveLoansController {

    private final MemberActiveLoansService memberActiveLoansService;

    @Operation(summary = "Get current member's active loans")
    @GetMapping
    @PreAuthorize("hasRole('MEMBER')")
    public ResponseEntity<ApiResponse<Page<MemberLoanResponse>>> getActiveLoans(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "borrowedAt,desc") String sort,
            Authentication authentication) {

        Integer memberId = extractMemberId(authentication);
        String[] sortParams = sort.split(",");
        Sort.Direction direction = sortParams.length > 1 && sortParams[1].equalsIgnoreCase("asc") ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortParams[0]));

        return ResponseEntity.ok(ApiResponse.success(memberActiveLoansService.getActiveLoans(memberId, pageable)));
    }

    @Operation(summary = "Get current member's active loans summary")
    @GetMapping("/summary")
    @PreAuthorize("hasRole('MEMBER')")
    public ResponseEntity<ApiResponse<MemberActiveLoansSummaryResponse>> getSummary(Authentication authentication) {
        Integer memberId = extractMemberId(authentication);
        return ResponseEntity.ok(ApiResponse.success(memberActiveLoansService.getSummary(memberId)));
    }

    @Operation(summary = "Get details of a specific active loan for current member")
    @GetMapping("/{loanId}")
    @PreAuthorize("hasRole('MEMBER')")
    public ResponseEntity<ApiResponse<MemberLoanResponse>> getLoanDetail(
            @PathVariable Integer loanId,
            Authentication authentication) {
        Integer memberId = extractMemberId(authentication);
        return ResponseEntity.ok(ApiResponse.success(memberActiveLoansService.getLoanDetail(memberId, loanId)));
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
