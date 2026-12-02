package com.library.catalog.controller;

import com.library.catalog.dto.CategoryDto;
import com.library.catalog.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {
    private final CategoryService service;

    @GetMapping
    public List<com.library.catalog.dto.LookupDto> getAll() {
        return service.getAll().stream()
            .map(c -> new com.library.catalog.dto.LookupDto(c.getCategoryId(), c.getName()))
            .collect(java.util.stream.Collectors.toList());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public CategoryDto create(@RequestBody CategoryDto dto) {
        return service.create(dto);
    }

    @GetMapping("/stats")
    public List<com.library.catalog.dto.CategoryStatsDto> getCategoryStats() {
        return service.getCategoryStats();
    }
}
