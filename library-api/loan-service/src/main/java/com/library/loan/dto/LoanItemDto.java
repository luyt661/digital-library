package com.library.loan.dto;
import lombok.Data;
import com.library.loan.entity.Status;
import java.time.LocalDateTime;

@Data
public class LoanItemDto {
    private Integer loanItemId;
    private Integer bookId;
    private Integer copyId;
    private Status status;
    private LocalDateTime dueAt;
    private Integer renewalCount;
}
