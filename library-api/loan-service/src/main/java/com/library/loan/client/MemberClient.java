package com.library.loan.client;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
@RequiredArgsConstructor
public class MemberClient {
    private final RestClient memberRestClient;

    @Data
    public static class MemberResponse {
        private Integer memberId;
        private String membershipNumber;
        private String email;
        private String fullName;
        private String status;
        private Integer maxActiveLoans;
        private String avatarUrl;
        private String phone;
    }

    public MemberResponse getMember(Integer memberId) {
        return memberRestClient.get()
                .uri("/api/members/{id}", memberId)
                .retrieve()
                .body(MemberResponse.class);
    }

    @Data
    public static class MemberBatchResponse {
        private Integer memberId;
        private String fullName;
        private String membershipNumber;
        private String avatarUrl;
    }

    @io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker(name = "memberClient", fallbackMethod = "getMembersBatchFallback")
    @io.github.resilience4j.timelimiter.annotation.TimeLimiter(name = "memberClient")
    public java.util.concurrent.CompletableFuture<java.util.List<MemberBatchResponse>> getMembersBatch(java.util.List<Integer> ids) {
        org.springframework.web.context.request.RequestAttributes attributes = org.springframework.web.context.request.RequestContextHolder.getRequestAttributes();
        return java.util.concurrent.CompletableFuture.supplyAsync(() -> {
            try {
                if (attributes != null) org.springframework.web.context.request.RequestContextHolder.setRequestAttributes(attributes);
                MemberBatchResponse[] response = memberRestClient.get()
                        .uri(uriBuilder -> uriBuilder.path("/api/members/batch").queryParam("ids", ids).build())
                        .retrieve()
                        .body(MemberBatchResponse[].class);
                return response != null ? java.util.List.of(response) : java.util.List.of();
            } finally {
                org.springframework.web.context.request.RequestContextHolder.resetRequestAttributes();
            }
        });
    }

    @io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker(name = "memberClient", fallbackMethod = "searchMemberIdsFallback")
    @io.github.resilience4j.timelimiter.annotation.TimeLimiter(name = "memberClient")
    public java.util.concurrent.CompletableFuture<java.util.List<Integer>> searchMemberIds(String keyword) {
        org.springframework.web.context.request.RequestAttributes attributes = org.springframework.web.context.request.RequestContextHolder.getRequestAttributes();
        return java.util.concurrent.CompletableFuture.supplyAsync(() -> {
            try {
                if (attributes != null) org.springframework.web.context.request.RequestContextHolder.setRequestAttributes(attributes);
                Integer[] response = memberRestClient.get()
                        .uri(uriBuilder -> uriBuilder.path("/api/members/search-ids").queryParam("keyword", keyword).build())
                        .retrieve()
                        .body(Integer[].class);
                return response != null ? java.util.List.of(response) : java.util.List.of();
            } finally {
                org.springframework.web.context.request.RequestContextHolder.resetRequestAttributes();
            }
        });
    }

    public java.util.concurrent.CompletableFuture<java.util.List<Integer>> searchMemberIdsFallback(String keyword, Throwable t) {
        return java.util.concurrent.CompletableFuture.completedFuture(java.util.List.of());
    }

    public java.util.concurrent.CompletableFuture<java.util.List<MemberBatchResponse>> getMembersBatchFallback(java.util.List<Integer> ids, Throwable t) {
        return java.util.concurrent.CompletableFuture.completedFuture(java.util.List.of());
    }
}
