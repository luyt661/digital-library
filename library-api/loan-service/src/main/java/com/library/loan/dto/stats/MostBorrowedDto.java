package com.library.loan.dto.stats;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data @NoArgsConstructor @AllArgsConstructor
public class MostBorrowedDto {
    private Integer bookId;
    private String title;
    private String authorName;
    private Long borrowCount;
    private Long availableCopies;
    private Long totalCopies;
    private String coverImage;
}
