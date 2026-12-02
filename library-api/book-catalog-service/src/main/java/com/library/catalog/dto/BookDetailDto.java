package com.library.catalog.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class BookDetailDto {
    private Integer bookId;
    private String isbn;
    private String title;
    private String description;
    private Integer publicationYear;
    private String language;
    private String bookType;
    private String status;
    private String coverImage;
    private java.time.LocalDateTime createdAt;
    private java.time.LocalDateTime updatedAt;
    private AuthorSummary author;
    private NamedReference publisher;
    private NamedReference category;
    private BookCopySummary copySummary;
    private DigitalBookInfo digitalInfo;
    private BookStatistics statistics;
    private List<BookCopyDto> copies;
    private List<RelatedBook> relatedBooks;

    @Data
    @Builder
    public static class AuthorSummary {
        private Integer authorId;
        private String fullName;
        private String biography;
    }

    @Data
    @Builder
    public static class NamedReference {
        private Integer id;
        private String name;
    }

    @Data
    @Builder
    public static class BookCopySummary {
        private long totalCopies;
        private long availableCopies;
        private long borrowedCopies;
        private long reservedCopies;
        private long maintenanceCopies;
        private long lostCopies;
        private long removedCopies;
    }

    @Data
    @Builder
    public static class DigitalBookInfo {
        private String fileFormat;
        private Integer maxConcurrentLoans;
        private Integer accessDurationDays;
        private Boolean downloadAllowed;
    }

    @Data
    @Builder
    public static class BookStatistics {
        private long totalBorrowCount;
        private long currentBorrowedCount;
        private long availableInventory;
        private long reservationCount;
    }

    @Data
    @Builder
    public static class RelatedBook {
        private Integer bookId;
        private String title;
        private String authorName;
        private String coverImage;
    }
}
