package com.library.catalog.dto;
import lombok.Data;

@Data
public class AdminBookDto {
    private Integer bookId;
    private String isbn;
    private String title;
    private String description;
    private Integer publicationYear;
    private String language;
    private String bookType;
    private String status;
    private String authorName;
    private String categoryName;
    private String coverImage;
    private long totalCopies;
    private long availableCopies;
    private String digitalFormats;
    private long activeReaders;
}
