package com.library.loan.dto.activeloan;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ActiveLoanResponse {
    private Integer loanId;
    private String membershipNumber;
    private String memberName;
    private String bookTitles;
    private Integer totalBooks;
    private LocalDateTime borrowedDate;
    private LocalDateTime nearestDueDate;
    private String remainingDays;
    private Integer overdueDays;
    private String status;
    private String avatar;
}
