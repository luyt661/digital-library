package com.library.fine.dto;
import lombok.Data;
@Data
public class FinePaymentDto {
    private Integer paymentId;
     private java.math.BigDecimal paymentAmount;
     private String paymentMethod;
     private java.time.LocalDateTime paymentDate;
    
}
