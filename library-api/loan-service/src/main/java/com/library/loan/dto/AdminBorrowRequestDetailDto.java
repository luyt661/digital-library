package com.library.loan.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class AdminBorrowRequestDetailDto {
    private Integer loanId;
    private MemberInfoDto member;
    private List<RequestedBookDto> requestedBooks;
    private LocalDateTime requestedAt;
    private String status;

    @Data
    public static class MemberInfoDto {
        private Integer memberId;
        private String membershipNumber;
        private String fullName;
        private String email;
        private Integer currentActiveLoans;
    }

    @Data
    public static class RequestedBookDto {
        private Integer loanItemId;
        private Integer bookId;
        private String title;
        private String isbn;
        private String authorName;
        private String categoryName;
        private String coverImage;
        private String bookType;
        private Integer copyId;
        private String copyBarcode;
    }
}
