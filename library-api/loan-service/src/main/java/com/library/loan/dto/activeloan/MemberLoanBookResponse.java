package com.library.loan.dto.activeloan;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MemberLoanBookResponse {
    private Integer loanItemId;
    private Integer bookId;
    private Integer copyId;
    private String barcode;
    private String title;
    private String author;
    private String isbn;
    private String coverImage;
    private LocalDateTime borrowedAt;
    private LocalDateTime dueAt;
    private String status;
    private BigDecimal fineAmount;
    private String fineStatus;
    private String format;
    private LocalDateTime returnedAt;
    private String note;
}
