package com.library.fine.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CalculateFineBatchRequest {
    private List<LoanItemOverdueDto> items;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LoanItemOverdueDto {
        private Integer loanItemId;
        private Integer overdueDays;
        private Integer memberId;

        public LoanItemOverdueDto(Integer loanItemId, Integer overdueDays) {
            this.loanItemId = loanItemId;
            this.overdueDays = overdueDays;
        }
    }
}
