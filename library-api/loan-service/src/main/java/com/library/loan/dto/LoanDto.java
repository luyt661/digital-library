package com.library.loan.dto;
import lombok.Data;
import com.library.loan.entity.Status;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class LoanDto {
    private Integer loanId;
    private Integer memberId;
    private Status status;
    private LocalDateTime borrowedAt;
    private List<LoanItemDto> items;
}
