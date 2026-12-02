package com.library.member.dto.response;

import lombok.Builder;
import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
@Builder
public class BookReviewsResponse {
    private double averageRating;
    private long totalReviews;
    private Map<Integer, Long> ratingDistribution;
    private List<BookReviewResponse> reviews;
    private int page;
    private int totalPages;
}
