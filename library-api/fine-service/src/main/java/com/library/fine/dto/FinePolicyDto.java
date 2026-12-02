package com.library.fine.dto;
import lombok.Data;
@Data
public class FinePolicyDto {
    private Integer policyId;
     private String name;
     private java.math.BigDecimal dailyRate;
     private Integer graceDays;
     private java.math.BigDecimal maximumFine;
     private Boolean isActive;
    
}
