package com.library.loan.controller;

import com.library.loan.dto.CreateLoanRequest;
import com.library.loan.dto.BookActionRequest;
import com.library.loan.dto.LoanDto;
import com.library.loan.dto.MemberReservationDto;
import com.library.loan.dto.ReservationDto;
import com.library.loan.dto.TrendingBookDto;
import com.library.loan.service.LoanService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.security.core.Authentication;
import io.jsonwebtoken.Claims;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/api/loans")
@RequiredArgsConstructor
public class LoanController {
    private final LoanService loanService;

    @PostMapping
    @PreAuthorize("hasAnyRole('MEMBER', 'LIBRARIAN', 'ADMIN')")
    public LoanDto createLoan(@RequestBody CreateLoanRequest request,
                              @RequestHeader("Idempotency-Key") String idempotencyKey) {
        return loanService.createLoan(request, idempotencyKey);
    }

    @PostMapping("/requests")
    @PreAuthorize("hasRole('MEMBER')")
    public LoanDto createBorrowRequest(
            Authentication authentication,
            @Valid @RequestBody com.library.loan.dto.CreateBorrowRequestDto request,
            @RequestHeader("Idempotency-Key") String idempotencyKey
    ) {
        return loanService.createBorrowRequest(
                currentMemberId(authentication),
                request.getBookIds(),
                idempotencyKey
        );
    }

    @PostMapping("/reservations")
    @PreAuthorize("hasRole('MEMBER')")
    public ReservationDto createReservation(
            Authentication authentication,
            @Valid @RequestBody BookActionRequest request
    ) {
        return loanService.createReservation(currentMemberId(authentication), request.getBookId());
    }

    @GetMapping("/reservations")
    @PreAuthorize("hasRole('MEMBER')")
    public List<MemberReservationDto> getReservations(Authentication authentication) {
        return loanService.getMemberReservations(currentMemberId(authentication));
    }

    @DeleteMapping("/reservations/{reservationId}")
    @PreAuthorize("hasRole('MEMBER')")
    public ReservationDto cancelReservation(
            Authentication authentication,
            @PathVariable Integer reservationId
    ) {
        return loanService.cancelReservation(currentMemberId(authentication), reservationId);
    }

    @PatchMapping("/{id}/items/{itemId}/return")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public LoanDto returnItem(@PathVariable Integer id, @PathVariable Integer itemId) {
        return loanService.returnItem(id, itemId);
    }

    @PatchMapping("/{id}/items/{itemId}/renew")
    @PreAuthorize("hasAnyRole('MEMBER', 'LIBRARIAN', 'ADMIN')")
    public LoanDto renewItem(@PathVariable Integer id, @PathVariable Integer itemId) {
        return loanService.renewItem(id, itemId);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('MEMBER', 'LIBRARIAN', 'ADMIN')")
    public List<LoanDto> getLoans(@RequestParam Integer memberId) {
        return loanService.getLoansByMember(memberId);
    }

    @GetMapping("/me/reading-stats")
    @PreAuthorize("hasRole('MEMBER')")
    public com.library.loan.dto.MemberReadingStatsDto getMyReadingStats(Authentication authentication) {
        return loanService.getMemberReadingStats(currentMemberId(authentication));
    }

    @GetMapping("/trending-books")
    @PreAuthorize("hasAnyRole('MEMBER', 'LIBRARIAN', 'ADMIN')")
    public List<TrendingBookDto> getTrendingBooks(
            @RequestParam(defaultValue = "30") int days,
            @RequestParam(defaultValue = "6") int limit
    ) {
        if (days < 1 || days > 365) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "days must be between 1 and 365");
        }
        if (limit < 1 || limit > 50) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "limit must be between 1 and 50");
        }
        return loanService.getTrendingBooks(days, limit);
    }

    // /admin/requests endpoints have been moved to BorrowRequestController

    private Integer currentMemberId(Authentication authentication) {
        if (!(authentication.getDetails() instanceof Claims claims)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Member identity is missing");
        }
        Integer memberId = claims.get("memberId", Integer.class);
        if (memberId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Member identity is missing");
        }
        return memberId;
    }
    
    private String currentUserEmail(Authentication authentication) {
        if (authentication != null && authentication.getDetails() instanceof Claims claims) {
            String email = claims.get("email", String.class);
            if (email != null) return email;
        }
        return authentication != null ? authentication.getName() : "system";
    }
}
