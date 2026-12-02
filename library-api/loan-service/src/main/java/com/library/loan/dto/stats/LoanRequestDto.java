package com.library.loan.dto.stats;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
@Data @NoArgsConstructor @AllArgsConstructor
public class LoanRequestDto {
    private Integer loanId;
    private String memberName;
    private Long itemCount;
    private LocalDateTime createdAt;
}
