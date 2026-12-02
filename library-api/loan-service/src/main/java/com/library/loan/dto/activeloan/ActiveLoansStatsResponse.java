package com.library.loan.dto.activeloan;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ActiveLoansStatsResponse {
    private long totalActiveLoans;
    private long currentlyBorrowedBooks;
    private long overdueLoans;
    private long dueToday;
}
