package com.library.loan.controller;

import com.library.loan.dto.activeloan.ActiveLoanDetailResponse;
import com.library.loan.dto.activeloan.ActiveLoanResponse;
import com.library.loan.dto.activeloan.ActiveLoansStatsResponse;
import com.library.loan.service.ActiveLoansService;
import com.library.loan.service.ExportActiveLoansService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.library.loan.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletResponse;

@Slf4j
@RestController
@RequestMapping("/api/loans/admin/active-loans")
@RequiredArgsConstructor
@Tag(name = "Admin Active Loans", description = "Endpoints for librarians and admins to manage active loans")
public class ActiveLoansController {

    private final ActiveLoansService activeLoansService;
    private final ExportActiveLoansService exportActiveLoansService;

    @Operation(summary = "Get active loans statistics")
    @GetMapping("/statistics")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public ResponseEntity<ApiResponse<ActiveLoansStatsResponse>> getStatistics() {
        return ResponseEntity.ok(ApiResponse.success(activeLoansService.getStatistics()));
    }

    @Operation(summary = "Get list of active loans")
    @GetMapping
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public ResponseEntity<ApiResponse<Page<ActiveLoanResponse>>> getList(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String loanStatusFilter,
            @RequestParam(required = false) String dueDateFilter,
            @RequestParam(required = false) Integer categoryId,
            @RequestParam(required = false) Integer authorId,
            @RequestParam(required = false) Integer publisherId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "loanId,desc") String sort) {
        
        String[] sortParams = sort.split(",");
        Sort.Direction direction = sortParams.length > 1 && sortParams[1].equalsIgnoreCase("asc") ? 
            Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortParams[0]));
        
        return ResponseEntity.ok(ApiResponse.success(activeLoansService.getActiveLoansList(keyword, loanStatusFilter, dueDateFilter, categoryId, authorId, publisherId, pageable)));
    }

    @Operation(summary = "Get details of a specific active loan")
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public ResponseEntity<ApiResponse<ActiveLoanDetailResponse>> getDetail(@PathVariable Integer id) {
        return ResponseEntity.ok(ApiResponse.success(activeLoansService.getActiveLoanDetail(id)));
    }

    @Operation(summary = "Export active loans to file")
    @GetMapping("/export")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public void export(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String loanStatusFilter,
            @RequestParam(required = false) String dueDateFilter,
            @RequestParam(required = false) Integer categoryId,
            @RequestParam(required = false) Integer authorId,
            @RequestParam(required = false) Integer publisherId,
            @RequestParam(defaultValue = "CSV") String format,
            HttpServletResponse response) throws java.io.IOException {
        exportActiveLoansService.exportData(keyword, loanStatusFilter, dueDateFilter, categoryId, authorId, publisherId, format, response);
    }

    @Operation(summary = "Return an active loan")
    @PostMapping("/{id}/return")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> returnLoan(
            @PathVariable Integer id,
            @RequestBody com.library.loan.dto.activeloan.ReturnLoanRequest request,
            org.springframework.security.core.Authentication authentication) {
        String userEmail = authentication != null ? authentication.getName() : "system";
        activeLoansService.returnLoan(id, request, userEmail);
        return ResponseEntity.ok(ApiResponse.success(null));
    }
}
