package com.library.loan.dto.stats;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data @NoArgsConstructor @AllArgsConstructor
public class ReturnedTodayDto {
    private Long returnedToday;
    private Double changeVsYesterdayPercent;
}
