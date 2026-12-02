package com.library.loan.dto.borrowrequest;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BorrowRequestStatsDto {
    private long pendingRequests;
    private long approvedToday;
    private long rejectedToday;
    private double averageProcessingTimeHours;
}
