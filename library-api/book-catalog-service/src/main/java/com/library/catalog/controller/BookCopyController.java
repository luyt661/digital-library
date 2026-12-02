package com.library.catalog.controller;

import com.library.catalog.dto.BookCopyDto;
import com.library.catalog.service.BookCopyService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookcopies")
@RequiredArgsConstructor
public class BookCopyController {
    private final BookCopyService service;

    @GetMapping
    public List<BookCopyDto> getAll() {
        return service.getAll();
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public BookCopyDto create(@RequestBody BookCopyDto dto) {
        return service.create(dto);
    }

    @GetMapping("/availability")
    public List<com.library.catalog.dto.BookAvailabilityDto> getAvailability(@RequestParam List<Integer> bookIds) {
        return service.getAvailability(bookIds);
    }

    @GetMapping("/batch")
    public List<BookCopyDto> getCopiesBatch(@RequestParam List<Integer> ids) {
        return service.getCopiesBatch(ids);
    }

    @GetMapping("/barcode/{barcode}")
    public BookCopyDto getByBarcode(@PathVariable String barcode) {
        return service.getByBarcode(barcode);
    }

    @PostMapping("/reserve-batch")
    public org.springframework.http.ResponseEntity<?> reserveBatch(@RequestBody java.util.List<Integer> copyIds) {
        try {
            return org.springframework.http.ResponseEntity.ok(service.reserveCopies(copyIds));
        } catch (RuntimeException e) {
            return org.springframework.http.ResponseEntity.status(org.springframework.http.HttpStatus.CONFLICT).body(e.getMessage());
        }
    }
}
