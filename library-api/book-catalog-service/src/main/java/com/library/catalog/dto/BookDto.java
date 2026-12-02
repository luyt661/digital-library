package com.library.catalog.dto;
import lombok.Data;

@Data
public class BookDto {
    private Integer bookId;
     private String isbn;
     private String title;
     private String description;
     private Integer publicationYear;
     private String language;
     private String bookType;
     private String status;
     private Integer authorId;
     private String authorName;
     private Integer publisherId;
     private Integer categoryId;
     private String categoryName;
     private String coverImage;
}
