package com.library.loan.controller;

import com.library.loan.dto.activeloan.MemberLoanResponse;
import com.library.loan.service.MemberHistoryService;
import io.jsonwebtoken.Claims;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/loans/member/history")
@RequiredArgsConstructor
public class MemberHistoryController {

    private final MemberHistoryService memberHistoryService;

    @GetMapping
    @PreAuthorize("hasRole('MEMBER')")
    public Page<MemberLoanResponse> getBorrowHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "borrowDate,desc") String sort,
            
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String period,
            @RequestParam(required = false) String format,
            Authentication authentication) {
        
        Integer memberId = extractMemberId(authentication);
        String[] sortParams = sort.split(",");
        Sort.Direction direction = sortParams.length > 1 && sortParams[1].equalsIgnoreCase("asc") ? Sort.Direction.ASC : Sort.Direction.DESC;
        
        // Ensure valid sort property
        String sortProperty = sortParams[0];
        if (sortProperty.equals("borrowDate")) sortProperty = "createdAt"; // internal field mapping
        
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortProperty));

        return memberHistoryService.getBorrowHistory(memberId, status, period, format, pageable);
    }

    private Integer extractMemberId(Authentication authentication) {
        if (authentication != null && authentication.getDetails() instanceof Claims claims) {
            Integer memberId = claims.get("memberId", Integer.class);
            if (memberId != null) {
                return memberId;
            }
        }
        throw new RuntimeException("Member ID not found in token");
    }
}
