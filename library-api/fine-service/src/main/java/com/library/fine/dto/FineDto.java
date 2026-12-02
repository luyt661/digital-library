package com.library.fine.dto;
import lombok.Data;
@Data
public class FineDto {
    private Integer fineId;
     private Integer memberId;
     private Integer loanItemId;
     private Integer policyId;
     private java.math.BigDecimal dailyRateSnapshot;
     private java.math.BigDecimal fineAmount;
     private com.library.fine.entity.Status status;
     private java.util.List<FinePaymentDto> payments;
    
}
