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
public class BorrowRequestExportDto {
    private String memberName;
    private String membershipNumber;
    private String bookTitles;
    private LocalDateTime requestedDate;
    private String status;
}
