package com.library.loan.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.library.loan.entity.*;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

public interface LoanRepository extends JpaRepository<Loan, Integer>, JpaSpecificationExecutor<Loan> {
    java.util.List<Loan> findByMemberId(Integer memberId);
    Page<Loan> findByMemberId(Integer memberId, Pageable pageable);
    Page<Loan> findByMemberIdAndStatusIn(Integer memberId, List<Status> statuses, Pageable pageable);
    Page<Loan> findByMemberIdAndStatus(Integer memberId, Status status, Pageable pageable);
    Page<Loan> findByStatus(Status status, Pageable pageable);

    @org.springframework.data.jpa.repository.Query("SELECT new com.library.loan.dto.MemberLoanStatsDto(l.memberId, " +
            "SUM(CASE WHEN l.status = com.library.loan.entity.Status.ACTIVE THEN 1 ELSE 0 END), " +
            "SUM(CASE WHEN l.status = com.library.loan.entity.Status.PENDING THEN 1 ELSE 0 END)) " +
            "FROM Loan l WHERE l.memberId IN :memberIds " +
            "GROUP BY l.memberId")
    java.util.List<com.library.loan.dto.MemberLoanStatsDto> getMemberLoanStats(@org.springframework.data.repository.query.Param("memberIds") java.util.List<Integer> memberIds);
    boolean existsByMemberIdAndStatusAndItems_BookId(
            Integer memberId,
            Status status,
            Integer bookId
    );
    long countByMemberIdAndStatus(Integer memberId, Status status);

    @Query("SELECT COUNT(l) FROM Loan l WHERE l.status = :status AND l.approvedAt BETWEEN :start AND :end")
    long countByStatusAndApprovedAtBetween(@Param("status") Status status, @Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT COUNT(l) FROM Loan l WHERE l.status = :status AND l.updatedAt BETWEEN :start AND :end")
    long countByStatusAndUpdatedAtBetween(@Param("status") Status status, @Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT l FROM Loan l WHERE l.status = :status AND l.approvedAt BETWEEN :start AND :end")
    List<Loan> findByStatusAndApprovedAtBetween(@Param("status") Status status, @Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT l FROM Loan l WHERE l.status = 'PENDING' " +
           "AND (cast(:keyword as text) IS NULL OR CAST(l.loanId AS string) LIKE :keyword) " +
           "AND (cast(:startDate as timestamp) IS NULL OR l.createdAt >= :startDate) " +
           "AND (cast(:endDate as timestamp) IS NULL OR l.createdAt <= :endDate)")
    Page<Loan> findPendingBorrowRequests(@Param("keyword") String keyword, @Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate, Pageable pageable);

    long countByStatus(Status status);
}
