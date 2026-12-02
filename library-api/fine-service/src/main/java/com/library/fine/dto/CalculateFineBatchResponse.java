package com.library.fine.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CalculateFineBatchResponse {
    private List<FineCalculationResult> results;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FineCalculationResult {
        private Integer loanItemId;
        private BigDecimal fineAmount;
        private String fineStatus;
    }
}
