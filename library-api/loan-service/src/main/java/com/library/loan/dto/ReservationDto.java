package com.library.loan.dto;

import com.library.loan.entity.ReservationStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class ReservationDto {
    private Integer reservationId;
    private Integer bookId;
    private ReservationStatus status;
    private Integer queuePosition;
    private LocalDateTime createdAt;
}
