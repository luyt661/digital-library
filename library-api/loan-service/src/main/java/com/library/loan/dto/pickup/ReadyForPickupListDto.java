package com.library.loan.dto.pickup;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReadyForPickupListDto {
    private Integer loanId;
    private Integer memberId;
    private String membershipNumber;
    private String memberName;
    private String avatar;
    private String bookTitles;
    private Integer assignedCopies;
    private LocalDateTime approvedAt;
    private LocalDateTime pickupDeadline;
    private String waitingTime;
    private String status;
}
