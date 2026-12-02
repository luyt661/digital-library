package com.library.catalog.controller;

import com.library.catalog.dto.AuthorDto;
import com.library.catalog.service.AuthorService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/authors")
@RequiredArgsConstructor
public class AuthorController {
    private final AuthorService service;

    @GetMapping
    public List<com.library.catalog.dto.LookupDto> getAll() {
        return service.getAll().stream()
            .map(a -> new com.library.catalog.dto.LookupDto(a.getAuthorId(), a.getFullName()))
            .collect(java.util.stream.Collectors.toList());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public AuthorDto create(@RequestBody AuthorDto dto) {
        return service.create(dto);
    }
}
