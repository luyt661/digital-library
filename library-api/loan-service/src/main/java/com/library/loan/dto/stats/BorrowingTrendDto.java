package com.library.loan.dto.stats;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data @NoArgsConstructor @AllArgsConstructor
public class BorrowingTrendDto {
    private String date;
    private Long count;
}
