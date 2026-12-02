package com.library.catalog.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.library.catalog.entity.*;
import java.util.List;

import org.springframework.data.jpa.repository.Query;
import com.library.catalog.dto.BookAvailabilityDto;
import java.util.Optional;

public interface BookCopyRepository extends JpaRepository<BookCopy, Integer> {
    boolean existsByBarcode(String barcode);
    List<BookCopy> findByBook_BookIdAndStatus(Integer bookId, Status status);
    List<BookCopy> findByBook_BookId(Integer bookId);
    List<BookCopy> findByCopyIdIn(List<Integer> copyIds);

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT c FROM BookCopy c WHERE c.copyId IN :copyIds")
    List<BookCopy> findAllByIdInAndLock(@org.springframework.data.repository.query.Param("copyIds") List<Integer> copyIds);
    
    @Query("SELECT new com.library.catalog.dto.BookAvailabilityDto(c.book.bookId, COUNT(c), SUM(CASE WHEN c.status = 'ACTIVE' THEN 1 ELSE 0 END)) " +
           "FROM BookCopy c WHERE c.book.bookId IN :bookIds GROUP BY c.book.bookId")
    List<BookAvailabilityDto> getAvailability(List<Integer> bookIds);

    Optional<BookCopy> findByBarcode(String barcode);

    long countByStatus(Status status);
    long countByBook_BookId(Integer bookId);
    long countByBook_BookIdAndStatus(Integer bookId, Status status);
}
