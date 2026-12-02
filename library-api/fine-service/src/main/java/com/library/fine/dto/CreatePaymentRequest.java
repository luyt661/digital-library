package com.library.fine.dto;
import lombok.Data;
@Data
public class CreatePaymentRequest {
    private java.math.BigDecimal amount;
     private String paymentMethod;
    
}
