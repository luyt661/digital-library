package com.library.catalog.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookRegistrationDto {
    private String isbn;
    private String title;
    private String description;
    private Integer publicationYear;
    private String language;
    private String coverImage;
    private Integer authorId;
    private Integer publisherId;
    private Integer categoryId;
    private String bookType;
    private String status;
    private DigitalBookDetailDto digitalBookDetail;
    private List<BookCopyRegistrationDto> bookCopies;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DigitalBookDetailDto {
        private String fileUrl;
        private String format;
        private Integer maxSimultaneousLoans;
        private Integer accessDurationDays;
        private Boolean downloadAllowed;
    }
}
