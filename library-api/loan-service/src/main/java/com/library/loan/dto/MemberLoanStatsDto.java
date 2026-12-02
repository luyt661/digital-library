package com.library.loan.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MemberLoanStatsDto {
    private Integer memberId;
    private long activeLoans;
    private long reservations;
}
