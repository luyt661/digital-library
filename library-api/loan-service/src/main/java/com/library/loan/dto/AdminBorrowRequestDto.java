package com.library.loan.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class AdminBorrowRequestDto {
    private Integer loanId;
    private Integer memberId;
    private String memberName;
    private String requestedBooksSummary;
    private LocalDateTime requestedAt;
    private String status;
}
