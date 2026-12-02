package com.library.loan.dto.activeloan;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MemberActiveLoanDetailResponse {
    private Integer loanId;
    private Integer loanItemId;
    private Integer bookId;
    private Integer copyId;
    private String bookTitle;
    private String isbn;
    private String coverImage;
    private String author;
    private String category;
    private String barcode;
    private String shelfCode;
    private LocalDateTime borrowedAt;
    private LocalDateTime dueAt;
    private Integer elapsedDays;
    private Integer totalLoanDays;
    private Integer remainingDays;
    private Integer overdueDays;
    private BigDecimal fineAmount;
    private String fineStatus;
    private String loanStatus;
    private Boolean canRenew;
    private String renewDisabledReason;
    private Integer renewCount;
}
