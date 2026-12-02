package com.library.fine.controller;

import com.library.fine.dto.FinePolicyDto;
import com.library.fine.service.FinePolicyService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/fine-policies")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
public class FinePolicyController {
    private final FinePolicyService service;

    @GetMapping
    public List<FinePolicyDto> getAll() {
        return service.getAllPolicies();
    }

    @PostMapping
    public FinePolicyDto create(@RequestBody FinePolicyDto dto) {
        return service.createPolicy(dto);
    }

    @GetMapping("/active")
    public FinePolicyDto getActive() {
        return service.getActivePolicy();
    }

    @PutMapping("/active")
    public FinePolicyDto updateActive(@RequestBody FinePolicyDto dto) {
        return service.updateActivePolicy(dto);
    }
}
