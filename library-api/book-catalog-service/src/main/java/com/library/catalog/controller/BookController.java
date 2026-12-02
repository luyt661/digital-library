package com.library.catalog.controller;

import com.library.catalog.dto.BookCopyDto;
import com.library.catalog.dto.BookDetailDto;
import com.library.catalog.dto.BookDto;
import com.library.catalog.dto.CopyStatusUpdate;
import com.library.catalog.service.BookService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.domain.Pageable;
import com.library.catalog.dto.BookCountDto;
import com.library.catalog.entity.Status;

import java.util.List;
import org.springframework.data.domain.Page;
import com.library.catalog.dto.AdminBookDto;
import com.library.catalog.dto.CatalogDashboardStatsDto;
import org.springframework.data.web.PageableDefault;
import org.springframework.data.domain.Sort;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/books")
@RequiredArgsConstructor
public class BookController {
    private final BookService bookService;

    @GetMapping
    public Page<com.library.catalog.dto.BookDto> getBooks(@PageableDefault(sort = "bookId", direction = Sort.Direction.DESC) Pageable pageable) {
        return new org.springframework.data.domain.PageImpl<>(bookService.getAllBooks(pageable));
    }

    @GetMapping("/stats/count")
    public BookCountDto getBookCountByStatus(@RequestParam Status status) {
        return bookService.getBookCountByStatus(status);
    }

    @GetMapping("/batch")
    public List<com.library.catalog.dto.BookDto> getBooksBatch(@RequestParam List<Integer> ids) {
        return bookService.getBooksBatch(ids);
    }

    @GetMapping("/search-ids")
    public List<Integer> searchBookIds(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer categoryId,
            @RequestParam(required = false) Integer authorId,
            @RequestParam(required = false) Integer publisherId) {
        return bookService.searchBookIds(keyword, categoryId, authorId, publisherId);
    }

    @GetMapping("/search")
    public Page<com.library.catalog.dto.SearchBookDto> searchBooks(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) List<Integer> categoryId,
            @RequestParam(required = false) List<Integer> authorId,
            @RequestParam(required = false) List<Integer> publisherId,
            @RequestParam(required = false) List<String> language,
            @RequestParam(required = false) List<String> bookType,
            @RequestParam(required = false) List<String> availability,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "Relevance") String sort) {
        
        org.springframework.data.domain.Sort pageSort = org.springframework.data.domain.Sort.unsorted();
        if ("Newest".equalsIgnoreCase(sort)) {
            pageSort = org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt");
        } else if ("Publication Year".equalsIgnoreCase(sort)) {
            pageSort = org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "publicationYear");
        } else if ("Title A-Z".equalsIgnoreCase(sort)) {
            pageSort = org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.ASC, "title");
        } else if ("Title Z-A".equalsIgnoreCase(sort)) {
            pageSort = org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "title");
        } else if ("Most Available".equalsIgnoreCase(sort)) {
            pageSort = org.springframework.data.jpa.domain.JpaSort.unsafe(org.springframework.data.domain.Sort.Direction.DESC, "(SELECT COUNT(bc) FROM BookCopy bc WHERE bc.book = b AND bc.status = com.library.catalog.entity.Status.ACTIVE)");
        } else {
            pageSort = org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "bookId");
        }
        
        Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size, pageSort);
        return bookService.searchBooks(keyword, categoryId, authorId, publisherId, language, bookType, availability, pageable);
    }

    @GetMapping("/{id}")
    public com.library.catalog.dto.BookDto getBook(@PathVariable Integer id) {
        return bookService.getBook(id);
    }

    @GetMapping("/admin/{id}")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public com.library.catalog.dto.AdminBookDetailsDto getAdminBookDetails(@PathVariable Integer id) {
        return bookService.getAdminBookDetails(id);
    }


    @GetMapping("/{id}/details")
    public BookDetailDto getBookDetails(@PathVariable Integer id) {
        return bookService.getBookDetails(id);
    }

    @GetMapping("/{id}/available-copies")
    public List<BookCopyDto> getAvailableCopies(@PathVariable Integer id) {
        return bookService.getAvailableCopies(id);
    }

    @PatchMapping("/copies/{copyId}/status")
    public void updateCopyStatus(@PathVariable Integer copyId, @RequestBody com.library.catalog.dto.CopyStatusUpdate update) {
        bookService.updateCopyStatus(copyId, update.getStatus());
    }

    @PutMapping("/copies/{copyId}")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public void updateBookCopy(@PathVariable Integer copyId, @RequestBody com.library.catalog.dto.BookCopyUpdateDto update) {
        bookService.updateBookCopy(copyId, update);
    }

    @GetMapping("/admin/stats")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public CatalogDashboardStatsDto getDashboardStats() {
        return bookService.getDashboardStats();
    }

    @GetMapping("/admin")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public Page<AdminBookDto> getAdminBooks(
            com.library.catalog.dto.CatalogSearchDto searchDto,
            @PageableDefault(sort = "bookId", direction = Sort.Direction.DESC) Pageable pageable) {
        return bookService.getAdminBooks(searchDto, pageable);
    }

    @GetMapping("/check-isbn")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public com.library.catalog.dto.IsbnCheckResponseDto checkIsbn(@RequestParam String isbn) {
        log.info("Request received to check ISBN: {}", isbn);
        return bookService.checkIsbn(isbn);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public void updateBookStatus(@PathVariable Integer id, @RequestBody com.library.catalog.dto.CopyStatusUpdate update) {
        log.info("Request received to update book status. BookID: {}, Status: {}", id, update.getStatus());
        bookService.updateBookStatus(id, Status.valueOf(update.getStatus()));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public com.library.catalog.dto.AdminBookDto createBook(@RequestBody com.library.catalog.dto.BookRegistrationDto dto) {
        log.info("Request received to create book. ISBN: {}", dto.getIsbn());
        return bookService.createBook(dto);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public com.library.catalog.dto.AdminBookDto updateBook(@PathVariable Integer id, @RequestBody com.library.catalog.dto.BookRegistrationDto dto) {
        log.info("Request received to update book. ID: {}", id);
        return bookService.updateBook(id, dto);
    }

    @PostMapping("/{isbn}/copies")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public void addBookCopies(@PathVariable String isbn, @RequestBody List<com.library.catalog.dto.BookCopyRegistrationDto> copies) {
        log.info("Request received to add copies. ISBN: {}, Count: {}", isbn, copies.size());
        bookService.addBookCopies(isbn, copies);
    }
}
