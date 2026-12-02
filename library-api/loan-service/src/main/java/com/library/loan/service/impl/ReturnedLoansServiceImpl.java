package com.library.loan.service.impl;

import com.library.loan.client.CatalogClient;
import com.library.loan.client.MemberClient;
import com.library.loan.dto.activeloan.ActiveLoanDetailResponse;
import com.library.loan.dto.returnedloan.ReturnedLoanResponse;
import com.library.loan.entity.Loan;
import com.library.loan.entity.LoanItem;
import com.library.loan.entity.Status;
import com.library.loan.mapper.ReturnedLoansMapper;
import com.library.loan.repository.LoanRepository;
import com.library.loan.service.ReturnedLoansService;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ReturnedLoansServiceImpl implements ReturnedLoansService {

    private final LoanRepository loanRepository;
    private final MemberClient memberClient;
    private final CatalogClient catalogClient;
    private final ReturnedLoansMapper returnedLoansMapper;

    @Override
    @Transactional(readOnly = true)
    public Page<ReturnedLoanResponse> getReturnedLoansList(String keyword, Integer categoryId, Integer authorId, Integer publisherId, Pageable pageable) {
        List<Integer> memberIds = null;
        List<Integer> bookIds = null;

        boolean hasMemberSearch = keyword != null && !keyword.isBlank();
        boolean hasBookSearch = (keyword != null && !keyword.isBlank()) || categoryId != null || authorId != null || publisherId != null;

        if (hasMemberSearch) {
            try {
                memberIds = memberClient.searchMemberIds(keyword).get();
            } catch (Exception e) {
                log.error("Failed to search members", e);
                memberIds = List.of();
            }
        }

        if (hasBookSearch) {
            try {
                bookIds = catalogClient.searchBookIds(keyword, categoryId, authorId, publisherId).get();
            } catch (Exception e) {
                log.error("Failed to search books", e);
                bookIds = List.of();
            }
        }

        Specification<Loan> spec = buildSpecification(keyword, memberIds, bookIds);
        Page<Loan> loansPage = loanRepository.findAll(spec, pageable);

        if (loansPage.isEmpty()) {
            return Page.empty(pageable);
        }

        List<Integer> currentMemberIds = loansPage.stream().map(Loan::getMemberId).distinct().collect(Collectors.toList());
        Map<Integer, MemberClient.MemberBatchResponse> memberMap = fetchMembersMap(currentMemberIds);

        List<Integer> currentBookIds = loansPage.stream()
                .flatMap(l -> l.getItems().stream())
                .map(LoanItem::getBookId)
                .distinct()
                .collect(Collectors.toList());
        Map<Integer, CatalogClient.BookBatchResponse> bookMap = fetchBooksMap(currentBookIds);

        return loansPage.map(loan -> returnedLoansMapper.toListResponse(loan, memberMap, bookMap));
    }

    private Specification<Loan> buildSpecification(String keyword, List<Integer> memberIds, List<Integer> bookIds) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            
            // Only COMPLETED loans
            predicates.add(cb.equal(root.get("status"), Status.COMPLETED));
            
            query.distinct(true);
            Join<Loan, LoanItem> items = root.join("items", JoinType.LEFT);

            if (keyword != null && !keyword.isBlank()) {
                List<Predicate> searchPredicates = new ArrayList<>();
                try {
                    Integer loanId = Integer.parseInt(keyword.replace("#L-", "").trim());
                    searchPredicates.add(cb.equal(root.get("loanId"), loanId));
                } catch (NumberFormatException ignored) {}
                
                if (memberIds != null && !memberIds.isEmpty()) {
                    searchPredicates.add(root.get("memberId").in(memberIds));
                }
                if (bookIds != null && !bookIds.isEmpty()) {
                    searchPredicates.add(items.get("bookId").in(bookIds));
                }
                
                if (searchPredicates.isEmpty()) {
                    predicates.add(cb.disjunction()); 
                } else {
                    predicates.add(cb.or(searchPredicates.toArray(new Predicate[0])));
                }
            } else if (bookIds != null) {
                if (bookIds.isEmpty()) {
                    predicates.add(cb.disjunction());
                } else {
                    predicates.add(items.get("bookId").in(bookIds));
                }
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private Map<Integer, MemberClient.MemberBatchResponse> fetchMembersMap(List<Integer> ids) {
        if (ids.isEmpty()) return Map.of();
        try {
            return memberClient.getMembersBatch(ids).get().stream()
                    .collect(Collectors.toMap(MemberClient.MemberBatchResponse::getMemberId, m -> m, (a, b) -> a));
        } catch (Exception e) {
            log.error("Failed to fetch members batch", e);
            return Map.of();
        }
    }

    private Map<Integer, CatalogClient.BookBatchResponse> fetchBooksMap(List<Integer> ids) {
        if (ids.isEmpty()) return Map.of();
        try {
            return catalogClient.getBooksBatch(ids).get().stream()
                    .collect(Collectors.toMap(CatalogClient.BookBatchResponse::getBookId, b -> b, (a, b) -> a));
        } catch (Exception e) {
            log.error("Failed to fetch books batch", e);
            return Map.of();
        }
    }

    @Override
    @Transactional(readOnly = true)
    public ActiveLoanDetailResponse getReturnedLoanDetail(Integer loanId) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new RuntimeException("Loan not found"));
                
        MemberClient.MemberResponse memberResponse = null;
        try {
            memberResponse = memberClient.getMember(loan.getMemberId());
        } catch (Exception e) {
            log.error("Failed to fetch member detail", e);
        }

        List<Integer> bookIds = loan.getItems().stream().map(LoanItem::getBookId).distinct().collect(Collectors.toList());
        Map<Integer, CatalogClient.BookBatchResponse> bookMap = fetchBooksMap(bookIds);
        
        List<Integer> copyIds = loan.getItems().stream().map(LoanItem::getCopyId).filter(id -> id != null).distinct().collect(Collectors.toList());
        Map<Integer, CatalogClient.BookCopyDetailResponse> copyMap = fetchCopiesMap(copyIds);

        return returnedLoansMapper.toDetailResponse(loan, memberResponse, bookMap, copyMap);
    }
    
    private Map<Integer, CatalogClient.BookCopyDetailResponse> fetchCopiesMap(List<Integer> ids) {
        if (ids.isEmpty()) return Map.of();
        try {
            return catalogClient.getCopiesBatch(ids).get().stream()
                    .collect(Collectors.toMap(CatalogClient.BookCopyDetailResponse::getCopyId, c -> c, (a, b) -> a));
        } catch (Exception e) {
            log.error("Failed to fetch copies batch", e);
            return Map.of();
        }
    }
}
