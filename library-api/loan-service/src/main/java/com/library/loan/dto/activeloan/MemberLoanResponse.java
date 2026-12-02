package com.library.loan.dto.activeloan;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MemberLoanResponse {
    private Integer id;
    private String loanCode;
    private LocalDateTime createdAt;
    private LocalDateTime borrowDate;
    private LocalDateTime dueDate;
    private Integer remainingDays;
    private Integer renewalCount;
    private Integer maxRenewalCount;
    private BigDecimal fineAmount;
    private String status;
    private Boolean canRenew;
    private String renewDisabledReason;
    
    private String borrowType;
    private LoanSummary summary;
    private List<MemberLoanBookResponse> books;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LoanSummary {
        private int totalBooks;
        private int returned;
        private int borrowing;
        private int overdue;
        private BigDecimal outstandingFine;
    }

}
