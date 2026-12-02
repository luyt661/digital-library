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
public class RenewBorrowResponse {
    private Integer borrowRequestId;
    private Integer renewCount;
    private LocalDateTime oldDueDate;
    private LocalDateTime newDueDate;
    private Integer remainingRenewals;
}
