package com.library.loan.client;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import java.util.List;

@Component
@RequiredArgsConstructor
public class CatalogClient {
    private final RestClient catalogRestClient;

    @Data
    public static class BookCopyResponse {
        private Integer copyId;
        private Integer bookId;
        private String status;
    }
    
    @Data
    public static class CopyStatusUpdate {
        private String status;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BookCopyDetailResponse {
        private Integer copyId;
        private Integer bookId;
        private String barcode;
        private String shelfCode;
        private String status;
        private String conditionStatus;
    }

    public List<BookCopyResponse> getAvailableCopies(Integer bookId) {
        BookCopyResponse[] copies = catalogRestClient.get()
                .uri("/api/books/{id}/available-copies", bookId)
                .retrieve()
                .body(BookCopyResponse[].class);
        return copies != null ? List.of(copies) : List.of();
    }
    
    public void updateCopyStatus(Integer copyId, String status) {
        CopyStatusUpdate update = new CopyStatusUpdate();
        update.setStatus(status);
        catalogRestClient.patch()
                .uri("/api/books/copies/{id}/status", copyId)
                .body(update)
                .retrieve()
                .toBodilessEntity();
    }

    public void reserveCopies(List<Integer> copyIds) {
        try {
            catalogRestClient.post()
                    .uri("/api/bookcopies/reserve-batch")
                    .body(copyIds)
                    .retrieve()
                    .toBodilessEntity();
        } catch (org.springframework.web.client.HttpClientErrorException.Conflict e) {
            throw new RuntimeException("One or more book copies are no longer available");
        }
    }

    public BookCopyDetailResponse getBookCopyByBarcode(String barcode) {
        try {
            return catalogRestClient.get()
                    .uri("/api/bookcopies/barcode/{barcode}", barcode)
                    .retrieve()
                    .body(BookCopyDetailResponse.class);
        } catch (org.springframework.web.client.HttpClientErrorException.NotFound e) {
            return null;
        }
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class BookBatchResponse {
        private Integer bookId;
        private String title;
        private String isbn;
        private String authorName;
        private String categoryName;
        private String bookType;
        private String coverImage;
    }

    @Data
    public static class BookAvailabilityResponse {
        private Integer bookId;
        private Long totalCopies;
        private Long availableCopies;
    }

    @io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker(name = "catalogClient", fallbackMethod = "getBooksBatchFallback")
    @io.github.resilience4j.timelimiter.annotation.TimeLimiter(name = "catalogClient")
    public java.util.concurrent.CompletableFuture<List<BookBatchResponse>> getBooksBatch(List<Integer> ids) {
        return java.util.concurrent.CompletableFuture.supplyAsync(() -> {
            BookBatchResponse[] response = catalogRestClient.get()
                    .uri(uriBuilder -> uriBuilder.path("/api/books/batch").queryParam("ids", ids).build())
                    .retrieve()
                    .body(BookBatchResponse[].class);
            return response != null ? List.of(response) : List.of();
        });
    }

    @io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker(name = "catalogClient", fallbackMethod = "searchBookIdsFallback")
    @io.github.resilience4j.timelimiter.annotation.TimeLimiter(name = "catalogClient")
    public java.util.concurrent.CompletableFuture<List<Integer>> searchBookIds(String keyword, Integer categoryId, Integer authorId, Integer publisherId) {
        return java.util.concurrent.CompletableFuture.supplyAsync(() -> {
            Integer[] response = catalogRestClient.get()
                    .uri(uriBuilder -> {
                        uriBuilder.path("/api/books/search-ids");
                        if (keyword != null) uriBuilder.queryParam("keyword", keyword);
                        if (categoryId != null) uriBuilder.queryParam("categoryId", categoryId);
                        if (authorId != null) uriBuilder.queryParam("authorId", authorId);
                        if (publisherId != null) uriBuilder.queryParam("publisherId", publisherId);
                        return uriBuilder.build();
                    })
                    .retrieve()
                    .body(Integer[].class);
            return response != null ? List.of(response) : List.of();
        });
    }

    public java.util.concurrent.CompletableFuture<List<Integer>> searchBookIdsFallback(String keyword, Integer categoryId, Integer authorId, Integer publisherId, Throwable t) {
        return java.util.concurrent.CompletableFuture.completedFuture(List.of());
    }

    public java.util.concurrent.CompletableFuture<List<BookBatchResponse>> getBooksBatchFallback(List<Integer> ids, Throwable t) {
        return java.util.concurrent.CompletableFuture.completedFuture(List.of());
    }

    @io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker(name = "catalogClient", fallbackMethod = "getAvailabilityFallback")
    @io.github.resilience4j.timelimiter.annotation.TimeLimiter(name = "catalogClient")
    public java.util.concurrent.CompletableFuture<List<BookAvailabilityResponse>> getAvailability(List<Integer> bookIds) {
        return java.util.concurrent.CompletableFuture.supplyAsync(() -> {
            BookAvailabilityResponse[] response = catalogRestClient.get()
                    .uri(uriBuilder -> uriBuilder.path("/api/bookcopies/availability").queryParam("bookIds", bookIds).build())
                    .retrieve()
                    .body(BookAvailabilityResponse[].class);
            return response != null ? List.of(response) : List.of();
        });
    }

    public java.util.concurrent.CompletableFuture<List<BookAvailabilityResponse>> getAvailabilityFallback(List<Integer> bookIds, Throwable t) {
        return java.util.concurrent.CompletableFuture.completedFuture(List.of());
    }

    @io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker(name = "catalogClient", fallbackMethod = "getCopiesBatchFallback")
    @io.github.resilience4j.timelimiter.annotation.TimeLimiter(name = "catalogClient")
    public java.util.concurrent.CompletableFuture<List<BookCopyDetailResponse>> getCopiesBatch(List<Integer> copyIds) {
        return java.util.concurrent.CompletableFuture.supplyAsync(() -> {
            BookCopyDetailResponse[] response = catalogRestClient.get()
                    .uri(uriBuilder -> uriBuilder.path("/api/bookcopies/batch").queryParam("ids", copyIds).build())
                    .retrieve()
                    .body(BookCopyDetailResponse[].class);
            return response != null ? List.of(response) : List.of();
        });
    }

    public java.util.concurrent.CompletableFuture<List<BookCopyDetailResponse>> getCopiesBatchFallback(List<Integer> copyIds, Throwable t) {
        return java.util.concurrent.CompletableFuture.completedFuture(List.of());
    }
}
