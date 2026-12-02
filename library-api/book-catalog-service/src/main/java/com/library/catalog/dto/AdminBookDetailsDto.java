package com.library.catalog.dto;

import lombok.Data;
import java.util.List;
import java.time.LocalDateTime;

@Data
public class AdminBookDetailsDto {
    private Integer bookId;
    private String isbn;
    private String title;
    private String description;
    private Integer publicationYear;
    private String language;
    private String bookType;
    private String status;
    private String authorName;
    private String publisherName;
    private String categoryName;
    private String coverImage;
    private LocalDateTime createdAt;
    private long totalCopies;
    private long availableCopies;
    private long borrowedCopies;
    private long maintenanceCopies;
    private long lostCopies;
    private List<BookCopyDto> copies;
}
