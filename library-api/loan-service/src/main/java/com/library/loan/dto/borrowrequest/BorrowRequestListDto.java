package com.library.loan.dto.borrowrequest;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BorrowRequestListDto {
    private Integer loanId;
    private Integer memberId;
    private String avatarUrl;
    private String memberName;
    private String membershipNumber;
    private Integer requestedBookCount;
    private LocalDateTime createdAt;
    private String status;
}
