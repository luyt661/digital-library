package com.library.loan.mapper;

import com.library.loan.client.CatalogClient;
import com.library.loan.client.MemberClient;
import com.library.loan.dto.activeloan.ActiveLoanDetailResponse;
import com.library.loan.dto.returnedloan.ReturnedLoanResponse;
import com.library.loan.entity.Loan;
import com.library.loan.entity.LoanItem;
import org.mapstruct.*;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Mapper(componentModel = "spring", builder = @Builder(disableBuilder = true))
public abstract class ReturnedLoansMapper {

    @Mapping(target = "loanId", source = "loan.loanId")
    @Mapping(target = "status", constant = "COMPLETED")
    public abstract ReturnedLoanResponse toListResponse(Loan loan, @Context Map<Integer, MemberClient.MemberBatchResponse> memberMap, @Context Map<Integer, CatalogClient.BookBatchResponse> bookMap);

    @AfterMapping
    protected void fillListResponse(Loan loan, @MappingTarget ReturnedLoanResponse dto, @Context Map<Integer, MemberClient.MemberBatchResponse> memberMap, @Context Map<Integer, CatalogClient.BookBatchResponse> bookMap) {
        MemberClient.MemberBatchResponse member = memberMap.get(loan.getMemberId());
        
        String bookTitles = loan.getItems().stream()
                .map(i -> {
                    CatalogClient.BookBatchResponse b = bookMap.get(i.getBookId());
                    return b != null ? b.getTitle() : "Unknown Book";
                })
                .collect(Collectors.joining(", "));
        
        LocalDateTime lastReturnedAt = loan.getItems().stream()
                .map(LoanItem::getReturnedAt)
                .filter(d -> d != null)
                .max(LocalDateTime::compareTo)
                .orElse(loan.getUpdatedAt()); // fallback

        dto.setMembershipNumber(member != null ? member.getMembershipNumber() : "Unknown");
        dto.setMemberName(member != null ? member.getFullName() : "Unknown");
        dto.setAvatar(member != null ? member.getAvatarUrl() : null);
        dto.setBookTitles(bookTitles);
        dto.setTotalBooks(loan.getItems().size());
        
        LocalDateTime borrowedAt = loan.getItems().isEmpty() ? null : loan.getItems().get(0).getBorrowedAt();
        dto.setBorrowedDate(borrowedAt);
        dto.setReturnedDate(lastReturnedAt);
    }

    public ActiveLoanDetailResponse toDetailResponse(Loan loan, MemberClient.MemberResponse memberResponse, Map<Integer, CatalogClient.BookBatchResponse> bookMap, Map<Integer, CatalogClient.BookCopyDetailResponse> copyMap) {
        ActiveLoanDetailResponse.MemberInfo memberInfo = new ActiveLoanDetailResponse.MemberInfo();
        if (memberResponse != null) {
            memberInfo.setMemberId(memberResponse.getMemberId());
            memberInfo.setMembershipNumber(memberResponse.getMembershipNumber());
            memberInfo.setFullName(memberResponse.getFullName());
            memberInfo.setEmail(memberResponse.getEmail());
            memberInfo.setAvatar(memberResponse.getAvatarUrl());
            memberInfo.setPhone(memberResponse.getPhone());
        }

        ActiveLoanDetailResponse.LoanInfo loanInfo = new ActiveLoanDetailResponse.LoanInfo();
        loanInfo.setLoanId(loan.getLoanId());
        loanInfo.setApprovedAt(loan.getUpdatedAt());
        loanInfo.setStatus(loan.getStatus().name());
        loanInfo.setTotalItems(loan.getItems().size());
        if (!loan.getItems().isEmpty()) {
            loanInfo.setBorrowedAt(loan.getItems().get(0).getBorrowedAt());
        }

        List<ActiveLoanDetailResponse.BorrowedBook> borrowedBooks = loan.getItems().stream().map(item -> {
            CatalogClient.BookBatchResponse book = bookMap.get(item.getBookId());
            CatalogClient.BookCopyDetailResponse copy = item.getCopyId() != null ? copyMap.get(item.getCopyId()) : null;
            
            ActiveLoanDetailResponse.BorrowedBook bb = new ActiveLoanDetailResponse.BorrowedBook();
            bb.setLoanItemId(item.getLoanItemId());
            bb.setBookId(item.getBookId());
            bb.setCopyId(item.getCopyId());
            bb.setBorrowedAt(item.getBorrowedAt());
            bb.setDueAt(item.getDueAt());
            bb.setReturnedAt(item.getReturnedAt());
            
            if (book != null) {
                bb.setBookTitle(book.getTitle());
                bb.setIsbn(book.getIsbn());
                bb.setAuthor(book.getAuthorName());
                bb.setCategory(book.getCategoryName());
                bb.setCoverImage(book.getCoverImage());
            }
            if (copy != null) {
                bb.setBarcode(copy.getBarcode());
                bb.setShelfCode(copy.getShelfCode());
                bb.setConditionStatus(copy.getConditionStatus());
            }
            
            bb.setCurrentStatus(item.getStatus() != null ? item.getStatus().name() : "RETURNED");
            
            if (item.getReturnedAt() == null) {
                bb.setRemainingDays("Unknown");
            } else {
                bb.setRemainingDays("Returned");
            }

            return bb;
        }).collect(Collectors.toList());

        return ActiveLoanDetailResponse.builder()
                .member(memberInfo)
                .loan(loanInfo)
                .borrowedBooks(borrowedBooks)
                .build();
    }
}
