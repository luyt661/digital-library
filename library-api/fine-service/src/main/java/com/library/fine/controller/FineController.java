package com.library.fine.controller;

import com.library.fine.dto.CreateFineRequest;
import com.library.fine.dto.CreatePaymentRequest;
import com.library.fine.dto.FineDto;
import com.library.fine.service.FineService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/fines")
@RequiredArgsConstructor
public class FineController {
    private final FineService fineService;

    @PostMapping
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public FineDto createFine(@RequestBody CreateFineRequest request) {
        return fineService.createFine(request);
    }

    @PostMapping("/{id}/payments")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public FineDto createPayment(@PathVariable Integer id, @RequestBody CreatePaymentRequest request) {
        return fineService.addPayment(id, request);
    }

    @GetMapping("/stats/members-batch")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public java.util.List<com.library.fine.dto.MemberFineStatsDto> getMemberFineStatsBatch(@RequestParam java.util.List<Integer> memberIds) {
        return fineService.getMemberFineStatsBatch(memberIds);
    }
}
