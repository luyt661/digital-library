package com.library.loan.dto.activeloan;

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
public class ActiveLoanDetailResponse {
    private MemberInfo member;
    private LoanInfo loan;
    private List<BorrowedBook> borrowedBooks;

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class MemberInfo {
        private Integer memberId;
        private String membershipNumber;
        private String avatar;
        private String fullName;
        private String email;
        private String phone;
        private LocalDateTime joinedAt;
        private Integer currentActiveLoans;
    }

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class LoanInfo {
        private Integer loanId;
        private LocalDateTime borrowedAt;
        private LocalDateTime approvedAt;
        private String createdBy;
        private String approvedBy;
        private String status;
        private Integer totalItems;
    }

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class BorrowedBook {
        private Integer loanItemId;
        private Integer bookId;
        private String bookTitle;
        private String isbn;
        private String coverImage;
        private String author;
        private String publisher;
        private String category;
        private String bookType;
        private Integer copyId;
        private String barcode;
        private String shelfCode;
        private String conditionStatus;
        private LocalDateTime borrowedAt;
        private LocalDateTime dueAt;
        private LocalDateTime returnedAt;
        private String currentStatus;
        private String remainingDays;
        private Integer overdueDays;
    }
}
