package com.library.loan.controller;

import com.library.loan.dto.BorrowingPolicyDto;
import com.library.loan.service.BorrowingPolicyService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/borrowing-policies")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
public class BorrowingPolicyController {
    private final BorrowingPolicyService service;

    @GetMapping("/active")
    public BorrowingPolicyDto getActive() {
        return service.getActivePolicy();
    }

    @PutMapping("/active")
    public BorrowingPolicyDto updateActive(@RequestBody BorrowingPolicyDto dto) {
        return service.updateActivePolicy(dto);
    }
}
