package com.library.loan.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MemberReadingStatsDto {
    private long booksBorrowed;
    private long currentlyReading;
    private long dayStreak;
    private long savedQuotes;
}
