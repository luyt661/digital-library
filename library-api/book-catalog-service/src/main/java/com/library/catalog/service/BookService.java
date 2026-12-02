package com.library.catalog.service;

import com.library.catalog.dto.BookCopyDto;
import com.library.catalog.dto.BookDetailDto;
import com.library.catalog.dto.BookDto;
import com.library.catalog.entity.Book;
import com.library.catalog.entity.BookCopy;
import com.library.catalog.entity.Status;
import com.library.catalog.entity.BookType;
import com.library.catalog.mapper.BookCopyMapper;
import com.library.catalog.mapper.BookMapper;
import com.library.catalog.repository.BookCopyRepository;
import com.library.catalog.repository.BookRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.data.domain.Pageable;
import com.library.catalog.dto.BookCountDto;

import java.util.List;
import java.util.stream.Collectors;
import com.library.catalog.dto.AdminBookDto;
import com.library.catalog.dto.CatalogDashboardStatsDto;
import org.springframework.data.domain.Page;

import lombok.extern.slf4j.Slf4j;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class BookService {
    private final BookRepository bookRepository;
    private final BookCopyRepository bookCopyRepository;
    private final com.library.catalog.repository.AuthorRepository authorRepository;
    private final com.library.catalog.repository.PublisherRepository publisherRepository;
    private final com.library.catalog.repository.CategoryRepository categoryRepository;
    private final BookMapper bookMapper;
    private final BookCopyMapper bookCopyMapper;

    public List<BookDto> getAllBooks(Pageable pageable) {
        if (pageable == null || pageable.isUnpaged()) {
            return bookRepository.findAll().stream().map(bookMapper::toDto).collect(Collectors.toList());
        }
        return bookRepository.findAll(pageable).getContent().stream().map(bookMapper::toDto).collect(Collectors.toList());
    }

    public BookCountDto getBookCountByStatus(Status status) {
        return new BookCountDto(bookRepository.countByStatus(status));
    }

    public List<BookDto> getBooksBatch(List<Integer> ids) {
        return bookRepository.findAllByBookIdIn(ids).stream().map(bookMapper::toDto).collect(Collectors.toList());
    }

    
    public com.library.catalog.dto.AdminBookDetailsDto getAdminBookDetails(Integer id) {
        Book book = bookRepository.findById(id).orElseThrow(() -> new RuntimeException("Book not found"));
        com.library.catalog.dto.AdminBookDetailsDto dto = new com.library.catalog.dto.AdminBookDetailsDto();
        dto.setBookId(book.getBookId());
        dto.setIsbn(book.getIsbn());
        dto.setTitle(book.getTitle());
        dto.setDescription(book.getDescription());
        dto.setPublicationYear(book.getPublicationYear());
        dto.setLanguage(book.getLanguage());
        if (book.getBookType() != null) dto.setBookType(book.getBookType().name());
        if (book.getStatus() != null) dto.setStatus(book.getStatus().name());
        dto.setCoverImage(book.getCoverImage());
        dto.setCreatedAt(book.getCreatedAt());
        
        if (book.getAuthor() != null) dto.setAuthorName(book.getAuthor().getFullName());
        if (book.getPublisher() != null) dto.setPublisherName(book.getPublisher().getName());
        if (book.getCategory() != null) dto.setCategoryName(book.getCategory().getName());
        
        List<BookCopyDto> copies = bookCopyRepository.findByBook_BookId(id)
            .stream().map(bookCopyMapper::toDto).collect(java.util.stream.Collectors.toList());
        dto.setCopies(copies);
        dto.setTotalCopies(copies.size());
        dto.setAvailableCopies(copies.stream().filter(c -> "ACTIVE".equals(c.getStatus())).count());
        dto.setBorrowedCopies(copies.stream().filter(c -> "BORROWED".equals(c.getStatus())).count());
        dto.setMaintenanceCopies(copies.stream().filter(c -> "MAINTENANCE".equals(c.getStatus())).count());
        dto.setLostCopies(copies.stream().filter(c -> "LOST".equals(c.getStatus())).count());
        return dto;
    }

    public BookDto getBook(Integer id) {
        return bookRepository.findById(id).map(bookMapper::toDto).orElseThrow(() -> new RuntimeException("Book not found"));
    }

    @Transactional(readOnly = true)
    public BookDetailDto getBookDetails(Integer id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Book not found"));
        
        List<BookCopy> copies = java.util.Collections.emptyList();
        if (com.library.catalog.entity.BookType.PHYSICAL.equals(book.getBookType())) {
            copies = bookCopyRepository.findByBook_BookId(id);
        }

        long availableCopies = copies.stream().filter(copy -> copy.getStatus() == Status.ACTIVE).count();
        long borrowedCopies = copies.stream().filter(copy -> copy.getStatus() == Status.INACTIVE).count();
        long reservedCopies = copies.stream().filter(copy -> copy.getStatus() == Status.PENDING).count();
        long maintenanceCopies = copies.stream().filter(copy -> copy.getStatus() == Status.MAINTENANCE).count();
        long lostCopies = copies.stream().filter(copy -> copy.getStatus() == Status.LOST).count();
        long removedCopies = copies.stream().filter(copy -> copy.getStatus() == Status.REMOVED).count();

        BookDetailDto.DigitalBookInfo digitalInfo = null;
        if (com.library.catalog.entity.BookType.DIGITAL.equals(book.getBookType()) && book.getDigitalBookDetail() != null) {
            com.library.catalog.entity.DigitalBookDetail detail = book.getDigitalBookDetail();
            digitalInfo = BookDetailDto.DigitalBookInfo.builder()
                    .fileFormat(detail.getFileFormat())
                    .maxConcurrentLoans(detail.getMaxConcurrentLoans())
                    .accessDurationDays(detail.getAccessDurationDays())
                    .downloadAllowed(detail.getDownloadAllowed())
                    .build();
        }

        List<BookDetailDto.RelatedBook> relatedBooks = book.getCategory() == null
                ? List.of()
                : bookRepository
                        .findTop6ByCategory_CategoryIdAndBookIdNotAndStatusOrderByCreatedAtDesc(
                                book.getCategory().getCategoryId(),
                                id,
                                Status.ACTIVE
                        )
                        .stream()
                        .map(related -> BookDetailDto.RelatedBook.builder()
                                .bookId(related.getBookId())
                                .title(related.getTitle())
                                .authorName(related.getAuthor() != null ? related.getAuthor().getFullName() : null)
                                .coverImage(related.getCoverImage())
                                .build())
                        .toList();

        return BookDetailDto.builder()
                .bookId(book.getBookId())
                .isbn(book.getIsbn())
                .title(book.getTitle())
                .description(book.getDescription())
                .publicationYear(book.getPublicationYear())
                .language(book.getLanguage())
                .bookType(book.getBookType() != null ? book.getBookType().name() : null)
                .status(book.getStatus() != null ? book.getStatus().name() : null)
                .coverImage(book.getCoverImage())
                .createdAt(book.getCreatedAt())
                .updatedAt(book.getUpdatedAt())
                .author(book.getAuthor() == null ? null : BookDetailDto.AuthorSummary.builder()
                        .authorId(book.getAuthor().getAuthorId())
                        .fullName(book.getAuthor().getFullName())
                        .biography(book.getAuthor().getBiography())
                        .build())
                .publisher(book.getPublisher() == null ? null : BookDetailDto.NamedReference.builder()
                        .id(book.getPublisher().getPublisherId())
                        .name(book.getPublisher().getName())
                        .build())
                .category(book.getCategory() == null ? null : BookDetailDto.NamedReference.builder()
                        .id(book.getCategory().getCategoryId())
                        .name(book.getCategory().getName())
                        .build())
                .copySummary(BookDetailDto.BookCopySummary.builder()
                        .totalCopies(copies.size())
                        .availableCopies(availableCopies)
                        .borrowedCopies(borrowedCopies)
                        .reservedCopies(reservedCopies)
                        .maintenanceCopies(maintenanceCopies)
                        .lostCopies(lostCopies)
                        .removedCopies(removedCopies)
                        .build())
                .digitalInfo(digitalInfo)
                .statistics(BookDetailDto.BookStatistics.builder()
                        .totalBorrowCount(0)
                        .currentBorrowedCount(borrowedCopies)
                        .availableInventory(availableCopies)
                        .reservationCount(reservedCopies)
                        .build())
                .copies(copies.stream()
                        .sorted(java.util.Comparator.comparing(BookCopy::getShelfCode, java.util.Comparator.nullsLast(String::compareTo)))
                        .map(bookCopyMapper::toDto)
                        .toList())
                .relatedBooks(relatedBooks)
                .build();
    }

    public List<BookCopyDto> getAvailableCopies(Integer bookId) {
        return bookCopyRepository.findByBook_BookIdAndStatus(bookId, Status.ACTIVE)
                .stream().map(bookCopyMapper::toDto).collect(Collectors.toList());
    }

    public void updateCopyStatus(Integer copyId, String statusStr) {
        com.library.catalog.entity.BookCopy copy = bookCopyRepository.findById(copyId)
                .orElseThrow(() -> new RuntimeException("Copy not found"));
        copy.setStatus(Status.valueOf(statusStr));
        bookCopyRepository.save(copy);
    }

    public void updateBookCopy(Integer copyId, com.library.catalog.dto.BookCopyUpdateDto update) {
        com.library.catalog.entity.BookCopy copy = bookCopyRepository.findById(copyId)
                .orElseThrow(() -> new RuntimeException("Copy not found"));
        if (update.getShelf() != null) copy.setShelfCode(update.getShelf());
        if (update.getCondition() != null) copy.setConditionStatus(update.getCondition());
        if (update.getStatus() != null) copy.setStatus(Status.valueOf(update.getStatus().toUpperCase()));
        bookCopyRepository.save(copy);
    }

    public CatalogDashboardStatsDto getDashboardStats() {
        long totalBooks = bookRepository.count();
        long physicalBooks = bookRepository.countByBookType(com.library.catalog.entity.BookType.PHYSICAL);
        long digitalBooks = bookRepository.countByBookType(com.library.catalog.entity.BookType.DIGITAL);
        long availableCopies = bookCopyRepository.countByStatus(Status.ACTIVE);
        
        return new CatalogDashboardStatsDto(totalBooks, physicalBooks, digitalBooks, availableCopies);
    }

    public Page<AdminBookDto> getAdminBooks(com.library.catalog.dto.CatalogSearchDto searchDto, Pageable pageable) {
        String typeStr = searchDto.getType();
        String statusStr = searchDto.getStatus();
        String search = searchDto.getSearch();
        Integer categoryId = searchDto.getCategoryId();

        com.library.catalog.entity.BookType type = typeStr != null && !typeStr.trim().isEmpty() ? com.library.catalog.entity.BookType.valueOf(typeStr) : null;
        Status status = statusStr != null && !statusStr.trim().isEmpty() ? Status.valueOf(statusStr) : null;
        String searchTerm = search != null && !search.trim().isEmpty() ? search : null;
        
        return bookRepository.findByFilters(searchTerm, type, categoryId, status, pageable)
            .map(this::mapToAdminBookDto);
    }

    public com.library.catalog.dto.IsbnCheckResponseDto checkIsbn(String isbn) {
        return bookRepository.findByIsbn(isbn)
            .map(book -> new com.library.catalog.dto.IsbnCheckResponseDto(true, mapToAdminBookDto(book)))
            .orElseGet(() -> new com.library.catalog.dto.IsbnCheckResponseDto(false, null));
    }

    private AdminBookDto mapToAdminBookDto(Book book) {
        AdminBookDto dto = new AdminBookDto();
        dto.setBookId(book.getBookId());
        dto.setIsbn(book.getIsbn());
        dto.setTitle(book.getTitle());
        dto.setDescription(book.getDescription());
        dto.setPublicationYear(book.getPublicationYear());
        dto.setLanguage(book.getLanguage());
        if (book.getBookType() != null) dto.setBookType(book.getBookType().name());
        if (book.getStatus() != null) dto.setStatus(book.getStatus().name());
        dto.setCoverImage(book.getCoverImage());
        
        if (book.getAuthor() != null) dto.setAuthorName(book.getAuthor().getFullName());
        if (book.getCategory() != null) dto.setCategoryName(book.getCategory().getName());
        
        if (book.getBookType() == com.library.catalog.entity.BookType.PHYSICAL) {
            dto.setTotalCopies(bookCopyRepository.countByBook_BookId(book.getBookId()));
            dto.setAvailableCopies(bookCopyRepository.countByBook_BookIdAndStatus(book.getBookId(), Status.ACTIVE));
        } else if (book.getBookType() == com.library.catalog.entity.BookType.DIGITAL) {
            if (book.getDigitalBookDetail() != null) {
                dto.setDigitalFormats(book.getDigitalBookDetail().getFileFormat());
                dto.setActiveReaders(0);
            }
        }
        
        return dto;
    }

    public void updateBookStatus(Integer bookId, Status status) {
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new RuntimeException("Book not found"));
        book.setStatus(status);
        bookRepository.save(book);
    }

    @Transactional(rollbackFor = Exception.class)
    
    public com.library.catalog.dto.AdminBookDto updateBook(Integer id, com.library.catalog.dto.BookRegistrationDto dto) {
        Book book = bookRepository.findById(id).orElseThrow(() -> new RuntimeException("Book not found"));
        book.setTitle(dto.getTitle());
        book.setDescription(dto.getDescription());
        book.setPublicationYear(dto.getPublicationYear());
        book.setLanguage(dto.getLanguage());
        book.setBookType(BookType.valueOf(dto.getBookType()));
        book.setStatus(Status.valueOf(dto.getStatus()));
        
        if (dto.getCoverImage() != null) {
            book.setCoverImage(dto.getCoverImage());
        }

        if (dto.getAuthorId() != null) {
            book.setAuthor(authorRepository.findById(dto.getAuthorId()).orElseThrow(() -> new RuntimeException("Author not found")));
        }
        if (dto.getPublisherId() != null) {
            book.setPublisher(publisherRepository.findById(dto.getPublisherId()).orElseThrow(() -> new RuntimeException("Publisher not found")));
        }
        if (dto.getCategoryId() != null) {
            book.setCategory(categoryRepository.findById(dto.getCategoryId()).orElseThrow(() -> new RuntimeException("Category not found")));
        }

        bookRepository.save(book);
        
        // Return updated AdminBookDto
        com.library.catalog.dto.AdminBookDto result = new com.library.catalog.dto.AdminBookDto();
        result.setBookId(book.getBookId());
        result.setIsbn(book.getIsbn());
        result.setTitle(book.getTitle());
        result.setDescription(book.getDescription());
        result.setPublicationYear(book.getPublicationYear());
        result.setLanguage(book.getLanguage());
        result.setBookType(book.getBookType().name());
        result.setStatus(book.getStatus().name());
        result.setCoverImage(book.getCoverImage());
        if (book.getAuthor() != null) result.setAuthorName(book.getAuthor().getFullName());
        if (book.getCategory() != null) result.setCategoryName(book.getCategory().getName());
        return result;
    }

    public com.library.catalog.dto.AdminBookDto createBook(com.library.catalog.dto.BookRegistrationDto dto) {
        log.info("Transaction started for Book Registration. ISBN: {}", dto.getIsbn());

        if (bookRepository.findByIsbn(dto.getIsbn()).isPresent()) {
            log.error("Validation failed: ISBN {} already exists", dto.getIsbn());
            throw new com.library.catalog.exception.DuplicateResourceException("ISBN already exists.");
        }

        if (com.library.catalog.entity.BookType.PHYSICAL.name().equals(dto.getBookType())) {
            if (dto.getBookCopies() == null || dto.getBookCopies().isEmpty()) {
                log.error("Validation failed: Physical book requires at least 1 copy.");
                throw new com.library.catalog.exception.ValidationException("Physical books must have at least one copy.");
            }
            long uniqueBarcodes = dto.getBookCopies().stream().map(c -> c.getBarcode()).distinct().count();
            if (uniqueBarcodes != dto.getBookCopies().size()) {
                log.error("Validation failed: Duplicate barcodes in payload.");
                throw new com.library.catalog.exception.ValidationException("Duplicate barcodes are not allowed.");
            }
            for (com.library.catalog.dto.BookCopyRegistrationDto copy : dto.getBookCopies()) {
                if (bookCopyRepository.existsByBarcode(copy.getBarcode())) {
                    log.error("Validation failed: Barcode {} already exists in system", copy.getBarcode());
                    throw new com.library.catalog.exception.DuplicateResourceException("Barcode " + copy.getBarcode() + " already exists.");
                }
            }
        }

        Book book = new Book();
        book.setIsbn(dto.getIsbn());
        book.setTitle(dto.getTitle());
        book.setDescription(dto.getDescription());
        book.setPublicationYear(dto.getPublicationYear());
        book.setLanguage(dto.getLanguage());
        book.setCoverImage(dto.getCoverImage());
        
        if (dto.getBookType() != null) {
            book.setBookType(com.library.catalog.entity.BookType.valueOf(dto.getBookType()));
        }
        
        if (dto.getStatus() != null) {
            book.setStatus(Status.valueOf(dto.getStatus()));
        } else {
            book.setStatus(Status.ACTIVE);
        }

        if (dto.getAuthorId() != null) {
            book.setAuthor(authorRepository.findById(dto.getAuthorId())
                .orElseThrow(() -> new com.library.catalog.exception.ValidationException("Author not found")));
        } else {
            throw new com.library.catalog.exception.ValidationException("Author is required.");
        }

        if (dto.getPublisherId() != null) {
            book.setPublisher(publisherRepository.findById(dto.getPublisherId())
                .orElseThrow(() -> new com.library.catalog.exception.ValidationException("Publisher not found")));
        } else {
            throw new com.library.catalog.exception.ValidationException("Publisher is required.");
        }

        if (dto.getCategoryId() != null) {
            book.setCategory(categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new com.library.catalog.exception.ValidationException("Category not found")));
        } else {
            throw new com.library.catalog.exception.ValidationException("Category is required.");
        }

        if (com.library.catalog.entity.BookType.DIGITAL.equals(book.getBookType())) {
            if (dto.getDigitalBookDetail() == null || dto.getDigitalBookDetail().getFileUrl() == null) {
                throw new com.library.catalog.exception.ValidationException("Digital book requires file details.");
            }
            com.library.catalog.entity.DigitalBookDetail digitalDetail = new com.library.catalog.entity.DigitalBookDetail();
            digitalDetail.setBook(book);
            digitalDetail.setFileUrl(dto.getDigitalBookDetail().getFileUrl());
            digitalDetail.setFileFormat(dto.getDigitalBookDetail().getFormat());
            digitalDetail.setMaxConcurrentLoans(dto.getDigitalBookDetail().getMaxSimultaneousLoans());
            digitalDetail.setAccessDurationDays(dto.getDigitalBookDetail().getAccessDurationDays());
            digitalDetail.setDownloadAllowed(dto.getDigitalBookDetail().getDownloadAllowed());
            book.setDigitalBookDetail(digitalDetail);
        }

        Book savedBook = bookRepository.save(book);
        log.info("Book {} saved successfully.", savedBook.getBookId());

        if (com.library.catalog.entity.BookType.PHYSICAL.equals(book.getBookType()) && dto.getBookCopies() != null) {
            for (com.library.catalog.dto.BookCopyRegistrationDto copyDto : dto.getBookCopies()) {
                com.library.catalog.entity.BookCopy copy = new com.library.catalog.entity.BookCopy();
                copy.setBook(savedBook);
                copy.setBarcode(copyDto.getBarcode());
                copy.setShelfCode(copyDto.getShelf());
                copy.setConditionStatus(copyDto.getCondition());
                copy.setStatus(Status.ACTIVE);
                bookCopyRepository.save(copy);
            }
            log.info("Saved {} copies for Book {}", dto.getBookCopies().size(), savedBook.getBookId());
        }

        log.info("Transaction committed successfully for Book Registration. ISBN: {}", dto.getIsbn());
        return mapToAdminBookDto(savedBook);
    }

    public void addBookCopies(String isbn, List<com.library.catalog.dto.BookCopyRegistrationDto> copies) {
        Book book = bookRepository.findByIsbn(isbn)
                .orElseThrow(() -> new RuntimeException("Book not found"));

        if (!com.library.catalog.entity.BookType.PHYSICAL.equals(book.getBookType())) {
            throw new RuntimeException("Cannot add physical copies to a digital book");
        }

        for (com.library.catalog.dto.BookCopyRegistrationDto copyDto : copies) {
            com.library.catalog.entity.BookCopy copy = new com.library.catalog.entity.BookCopy();
            copy.setBook(book);
            copy.setBarcode(copyDto.getBarcode());
            copy.setShelfCode(copyDto.getShelf());
            copy.setConditionStatus(copyDto.getCondition());
            copy.setStatus(Status.ACTIVE);
            bookCopyRepository.save(copy);
        }
    }

    public List<Integer> searchBookIds(String keyword, Integer categoryId, Integer authorId, Integer publisherId) {
        String kw = keyword != null && !keyword.trim().isEmpty() ? keyword.trim() : null;
        if (kw == null && categoryId == null && authorId == null && publisherId == null) {
            return java.util.Collections.emptyList();
        }
        return bookRepository.findBookIdsByFilters(kw, categoryId, authorId, publisherId);
    }

    public Page<com.library.catalog.dto.SearchBookDto> searchBooks(
            String keyword,
            List<Integer> categoryIds,
            List<Integer> authorIds,
            List<Integer> publisherIds,
            List<String> languages,
            List<String> bookTypesStr,
            List<String> availabilityStr,
            Pageable pageable) {
        
        String kw = keyword != null && !keyword.trim().isEmpty() ? keyword.trim() : null;
        
        boolean hasCategory = categoryIds != null && !categoryIds.isEmpty();
        boolean hasAuthor = authorIds != null && !authorIds.isEmpty();
        boolean hasPublisher = publisherIds != null && !publisherIds.isEmpty();
        boolean hasLanguage = languages != null && !languages.isEmpty();
        
        List<BookType> bookTypes = null;
        if (bookTypesStr != null && !bookTypesStr.isEmpty()) {
            bookTypes = bookTypesStr.stream()
                .map(String::toUpperCase)
                .map(BookType::valueOf)
                .collect(Collectors.toList());
        }
        boolean hasBookType = bookTypes != null && !bookTypes.isEmpty();

        String availability = null;
        if (availabilityStr != null && availabilityStr.size() == 1) {
            // Only apply availability filter if exactly one is selected.
            // If both AVAILABLE and UNAVAILABLE are selected, it means all.
            availability = availabilityStr.get(0).toUpperCase();
        }

        return bookRepository.searchBooks(
            kw, 
            hasCategory, categoryIds, 
            hasAuthor, authorIds, 
            hasPublisher, publisherIds, 
            hasLanguage, languages, 
            hasBookType, bookTypes, 
            availability, 
            pageable
        );
    }
}