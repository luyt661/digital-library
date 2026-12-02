package com.library.fine.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PayosPaymentResponse {
    private String checkoutUrl;
    private Long orderCode;
}
