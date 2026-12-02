package com.library.loan.dto.pickup;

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
public class ReadyForPickupDetailDto {
    private MemberInfo member;
    private LoanInfo loan;
    private List<AssignedBook> assignedBooks;

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class MemberInfo {
        private Integer memberId;
        private String membershipNumber;
        private String fullName;
        private String avatar;
        private String email;
        private String phone;
        private Integer currentActiveLoans;
    }

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class LoanInfo {
        private Integer loanId;
        private LocalDateTime approvedAt;
        private LocalDateTime pickupDeadline;
        private String preparedBy;
        private String waitingTime;
        private String status;
    }

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class AssignedBook {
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
        private String bookCopyStatus;
        private LocalDateTime borrowedAt;
        private LocalDateTime dueAt;
    }
}
