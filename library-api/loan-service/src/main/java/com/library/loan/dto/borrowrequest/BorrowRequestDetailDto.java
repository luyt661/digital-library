package com.library.loan.dto.borrowrequest;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BorrowRequestDetailDto {
    private MemberInfoDto memberInfo;
    private LoanInfoDto loanInfo;
    private List<RequestedBookDto> requestedBooks;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MemberInfoDto {
        private Integer memberId;
        private String memberName;
        private String avatarUrl;
        private String email;
        private String phone;
        private String membershipNumber;
        private Integer currentActiveLoans;
        private Integer outstandingFineCount;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class LoanInfoDto {
        private Integer loanId;
        private LocalDateTime createdAt;
        private String status;
        private Integer requestedBookCount;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RequestedBookDto {
        private Integer loanItemId;
        private Integer bookId;
        private String title;
        private String authorName;
        private String categoryName;
        private String coverImage;
        private String bookType;
        private Integer copyId;
    }
}
