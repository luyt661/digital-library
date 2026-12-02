package com.library.loan.client;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
public class FineClient {
    private final RestClient fineRestClient;

    @Data
    public static class MemberFineStatsResponse {
        private Integer memberId;
        private BigDecimal totalUnpaidFine;
        private Integer outstandingFineCount;
    }

    @io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker(name = "fineClient", fallbackMethod = "getFineStatsBatchFallback")
    @io.github.resilience4j.timelimiter.annotation.TimeLimiter(name = "fineClient")
    public java.util.concurrent.CompletableFuture<List<MemberFineStatsResponse>> getFineStatsBatch(List<Integer> memberIds) {
        return java.util.concurrent.CompletableFuture.supplyAsync(() -> {
            MemberFineStatsResponse[] response = fineRestClient.get()
                    .uri(uriBuilder -> uriBuilder.path("/api/internal/fines/stats/members-batch")
                            .queryParam("memberIds", memberIds)
                            .build())
                    .retrieve()
                    .body(MemberFineStatsResponse[].class);
            return response != null ? List.of(response) : List.of();
        });
    }

    public java.util.concurrent.CompletableFuture<List<MemberFineStatsResponse>> getFineStatsBatchFallback(List<Integer> memberIds, Throwable t) {
        return java.util.concurrent.CompletableFuture.completedFuture(List.of());
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @lombok.Builder
    public static class CalculateFineBatchRequest {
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

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @lombok.Builder
    public static class CalculateFineBatchResponse {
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

    public CalculateFineBatchResponse calculateFineBatch(CalculateFineBatchRequest request) {
        try {
            return fineRestClient.post()
                    .uri("/api/internal/fines/calculate-batch")
                    .body(request)
                    .retrieve()
                    .body(CalculateFineBatchResponse.class);
        } catch (Exception e) {
            return new CalculateFineBatchResponse(List.of());
        }
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @lombok.Builder
    public static class CreateFineRequest {
        private Integer memberId;
        private Integer loanItemId;
        private Integer overdueDays;
    }

    public void createFine(CreateFineRequest request) {
        try {
            fineRestClient.post()
                    .uri("/api/internal/fines")
                    .body(request)
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception e) {
            System.err.println("Failed to create fine: " + e.getMessage());
        }
    }
}
