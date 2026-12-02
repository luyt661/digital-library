package com.library.loan.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TrendingBookDto {
    private Integer bookId;
    private String title;
    private String author;
    private String coverImage;
    private Long borrowCount;
    private Long availableCopies;
    private Long totalCopies;
    private LocalDateTime lastBorrowedAt;
}
