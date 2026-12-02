package com.library.loan.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MemberReservationDto {
    private Integer reservationId;
    private LocalDateTime requestDate;
    private String status;
    private Integer queuePosition;
    private LocalDateTime estimatedAvailableDate;
    private Integer estimatedWaitingDays;
    private LocalDateTime pickupDeadline;
    private Boolean expired;
    
    private List<MemberReservationBookDto> books;
}
