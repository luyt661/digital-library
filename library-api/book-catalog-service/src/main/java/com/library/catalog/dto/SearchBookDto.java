package com.library.catalog.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SearchBookDto {
    private Integer bookId;
    private String isbn;
    private String title;
    private String description;
    private Integer publicationYear;
    private String language;
    private String bookType;
    private String coverImage;
    private String status;
    private String author;
    private String publisher;
    private String category;
    private Long totalCopies;
    private Long availableCopies;
}
