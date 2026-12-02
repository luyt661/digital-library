package com.library.catalog.controller;

import com.library.catalog.dto.CatalogSearchDto;
import com.library.catalog.service.ExportService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;

@RestController
@RequestMapping("/api/books/export")
@RequiredArgsConstructor
@Slf4j
public class ExportController {

    private final ExportService exportService;

    @GetMapping
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public void exportData(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) java.util.List<Integer> categoryId,
            @RequestParam(required = false) java.util.List<Integer> authorId,
            @RequestParam(required = false) java.util.List<Integer> publisherId,
            @RequestParam(required = false) java.util.List<String> language,
            @RequestParam(required = false) java.util.List<String> bookType,
            @RequestParam(required = false) java.util.List<String> availability,
            @RequestParam String exportType,
            @RequestParam String format,
            HttpServletResponse response) throws IOException {
        
        log.info("Request received to export data. Type: {}, Format: {}", exportType, format);
        exportService.exportData(keyword, categoryId, authorId, publisherId, language, bookType, availability, exportType, format, response);
    }
}
