package com.library.loan.controller;

import com.library.loan.dto.borrowrequest.*;
import com.library.loan.service.BorrowRequestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import io.jsonwebtoken.Claims;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/borrow-requests")
@RequiredArgsConstructor
public class BorrowRequestController {
    
    private final BorrowRequestService borrowRequestService;

    @GetMapping("/statistics")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public BorrowRequestStatsDto getStatistics() {
        return borrowRequestService.getStatistics();
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public Page<BorrowRequestListDto> getBorrowRequests(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate requestDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt,desc") String sort) {
        
        String[] sortParams = sort.split(",");
        Sort.Direction direction = sortParams.length > 1 && sortParams[1].equalsIgnoreCase("asc") ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortParams[0]));
        
        return borrowRequestService.getBorrowRequests(keyword, requestDate, pageable);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public BorrowRequestDetailDto getBorrowRequestDetails(@PathVariable Integer id) {
        return borrowRequestService.getBorrowRequestDetails(id);
    }

    @PostMapping("/{loanItemId}/assign-copy")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public BorrowRequestDetailDto.RequestedBookDto assignCopy(
            @PathVariable Integer loanItemId,
            @Valid @RequestBody AssignCopyDto request) {
        return borrowRequestService.assignCopy(loanItemId, request.getCopyId());
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public com.library.loan.dto.LoanDto approveRequest(
            @PathVariable Integer id,
            Authentication authentication) {
        return borrowRequestService.approveRequest(id, currentUserEmail(authentication));
    }

    @PostMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public com.library.loan.dto.LoanDto rejectRequest(
            @PathVariable Integer id,
            @Valid @RequestBody RejectRequestDto request,
            Authentication authentication) {
        return borrowRequestService.rejectRequest(id, request.getReason(), currentUserEmail(authentication));
    }

    @GetMapping("/export")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public ResponseEntity<byte[]> exportBorrowRequests(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate requestDate) {
        
        byte[] csvBytes = borrowRequestService.exportBorrowRequests(keyword, requestDate);
        
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=borrow-requests.csv");
        headers.set(HttpHeaders.CONTENT_TYPE, "text/csv");
        
        return ResponseEntity.ok()
                .headers(headers)
                .body(csvBytes);
    }

    private String currentUserEmail(Authentication authentication) {
        if (authentication != null && authentication.getDetails() instanceof Claims claims) {
            String email = claims.get("email", String.class);
            if (email != null) return email;
        }
        return authentication != null ? authentication.getName() : "system";
    }
}
