package com.library.loan.dto;
import lombok.Data;

@Data
public class BorrowingPolicyDto {
    private Integer policyId;
    private Boolean allowBookRenewal;
    private Integer maxActiveLoans;
    private Integer defaultDurationDays;
    private Integer maxRenewals;
    private Integer maxReservations;
    private Integer reservationExpirationHours;
    private Boolean isActive;
}
