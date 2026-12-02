package com.library.fine.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PayosPaymentRequest {
    private List<Integer> loanItemIds;
    private String cancelUrl;
    private String returnUrl;
}
