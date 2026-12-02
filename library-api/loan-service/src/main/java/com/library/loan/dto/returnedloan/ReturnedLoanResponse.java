package com.library.loan.dto.returnedloan;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReturnedLoanResponse {
    private Integer loanId;
    private String membershipNumber;
    private String memberName;
    private String avatar;
    private String bookTitles;
    private Integer totalBooks;
    private LocalDateTime borrowedDate;
    private LocalDateTime returnedDate;
    private String status;
}
