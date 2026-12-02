package com.library.loan.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.library.loan.entity.*;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.Collection;

public interface LoanItemRepository extends JpaRepository<LoanItem, Integer> {
    java.util.List<LoanItem> findByDueAtBeforeAndStatus(java.time.LocalDateTime date, com.library.loan.entity.Status status);

    long countByStatus(Status status);

    long countByStatusAndReturnedAtBetween(Status status, LocalDateTime start, LocalDateTime end);

    long countByStatusAndDueAtBefore(Status status, LocalDateTime now);

    long countByLoan_Status(Status status);

    long countByLoan_StatusAndReturnedAtIsNull(Status status);

    long countByLoan_StatusAndReturnedAtIsNullAndDueAtBefore(Status status, LocalDateTime now);

    long countByLoan_StatusAndReturnedAtIsNullAndDueAtBetween(Status status, LocalDateTime start, LocalDateTime end);

    @Query("SELECT FUNCTION('DATE', li.borrowedAt) as loanDate, COUNT(li) " +
           "FROM LoanItem li WHERE li.borrowedAt >= :startDate GROUP BY FUNCTION('DATE', li.borrowedAt) ORDER BY loanDate")
    java.util.List<Object[]> getBorrowingTrend(LocalDateTime startDate);

    @Query("SELECT li.bookId, COUNT(li) as borrowCount FROM LoanItem li GROUP BY li.bookId ORDER BY borrowCount DESC")
    java.util.List<Object[]> getMostBorrowed(Pageable pageable);

    @Query("""
           SELECT li.bookId, COUNT(li), MAX(li.borrowedAt)
           FROM LoanItem li
           WHERE li.borrowedAt IS NOT NULL
             AND li.borrowedAt >= :since
             AND li.status NOT IN :excludedStatuses
           GROUP BY li.bookId
           ORDER BY COUNT(li) DESC, MAX(li.borrowedAt) DESC, li.bookId ASC
           """)
    java.util.List<Object[]> getTrendingBooks(
            @Param("since") LocalDateTime since,
            @Param("excludedStatuses") Collection<Status> excludedStatuses,
            Pageable pageable
    );

    java.util.List<LoanItem> findByStatusAndDueAtBetween(Status status, LocalDateTime start, LocalDateTime end);

    @Query("SELECT li FROM LoanItem li JOIN li.loan l WHERE l.memberId = :memberId AND li.returnedAt IS NULL AND li.status IN :statuses")
    org.springframework.data.domain.Page<LoanItem> findActiveByMemberId(
            @Param("memberId") Integer memberId, 
            @Param("statuses") Collection<Status> statuses, 
            Pageable pageable);

    @Query("SELECT li FROM LoanItem li JOIN li.loan l WHERE l.memberId = :memberId AND li.returnedAt IS NULL AND li.status IN :statuses")
    java.util.List<LoanItem> findActiveByMemberId(
            @Param("memberId") Integer memberId, 
            @Param("statuses") Collection<Status> statuses);

    @Query("SELECT COUNT(li) FROM LoanItem li JOIN li.loan l WHERE l.memberId = :memberId AND li.status NOT IN :excludedStatuses")
    long countBorrowedBooksByMemberId(@Param("memberId") Integer memberId, @Param("excludedStatuses") Collection<Status> excludedStatuses);

    @Query("SELECT COUNT(li) FROM LoanItem li JOIN li.loan l WHERE l.memberId = :memberId AND li.status IN :activeStatuses")
    long countCurrentlyReadingByMemberId(@Param("memberId") Integer memberId, @Param("activeStatuses") Collection<Status> activeStatuses);

    java.util.List<LoanItem> findByStatus(Status status);
}
