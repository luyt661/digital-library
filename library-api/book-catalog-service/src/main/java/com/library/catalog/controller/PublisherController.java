package com.library.catalog.controller;

import com.library.catalog.dto.PublisherDto;
import com.library.catalog.service.PublisherService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/publishers")
@RequiredArgsConstructor
public class PublisherController {
    private final PublisherService service;

    @GetMapping
    public List<com.library.catalog.dto.LookupDto> getAll() {
        return service.getAll().stream()
            .map(p -> new com.library.catalog.dto.LookupDto(p.getPublisherId(), p.getName()))
            .collect(java.util.stream.Collectors.toList());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public PublisherDto create(@RequestBody PublisherDto dto) {
        return service.create(dto);
    }
}
