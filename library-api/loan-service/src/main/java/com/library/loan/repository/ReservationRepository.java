package com.library.loan.repository;

import com.library.loan.entity.Reservation;
import com.library.loan.entity.ReservationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReservationRepository extends JpaRepository<Reservation, Integer> {
    boolean existsByMemberIdAndBookIdAndStatus(
            Integer memberId,
            Integer bookId,
            ReservationStatus status
    );

    long countByBookIdAndStatus(Integer bookId, ReservationStatus status);

    Optional<Reservation> findByReservationIdAndMemberId(Integer reservationId, Integer memberId);

    List<Reservation> findByMemberIdOrderByCreatedAtDesc(Integer memberId);

    List<Reservation> findByBookIdAndStatusOrderByQueuePositionAsc(Integer bookId, ReservationStatus status);

    @org.springframework.data.jpa.repository.Query("SELECT DISTINCT r.bookId FROM Reservation r WHERE r.bookId IN :bookIds AND r.status = :status")
    List<Integer> findBookIdsWithPendingReservations(@org.springframework.data.repository.query.Param("bookIds") List<Integer> bookIds, @org.springframework.data.repository.query.Param("status") ReservationStatus status);
}
