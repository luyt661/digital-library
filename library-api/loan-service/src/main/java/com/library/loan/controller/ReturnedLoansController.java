package com.library.loan.controller;

import com.library.loan.dto.activeloan.ActiveLoanDetailResponse;
import com.library.loan.dto.returnedloan.ReturnedLoanResponse;
import com.library.loan.dto.ApiResponse;
import com.library.loan.service.ReturnedLoansService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/loans/admin/returned-loans")
@RequiredArgsConstructor
public class ReturnedLoansController {

    private final ReturnedLoansService returnedLoansService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<ReturnedLoanResponse>>> getReturnedLoansList(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer categoryId,
            @RequestParam(required = false) Integer authorId,
            @RequestParam(required = false) Integer publisherId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "updatedAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir
    ) {
        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<ReturnedLoanResponse> result = returnedLoansService.getReturnedLoansList(keyword, categoryId, authorId, publisherId, pageable);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ActiveLoanDetailResponse>> getReturnedLoanDetail(@PathVariable Integer id) {
        return ResponseEntity.ok(ApiResponse.success(returnedLoansService.getReturnedLoanDetail(id)));
    }
}
