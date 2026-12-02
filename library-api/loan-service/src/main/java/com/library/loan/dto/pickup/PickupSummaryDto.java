package com.library.loan.dto.pickup;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PickupSummaryDto {
    private long waitingForPickup;
    private long pickingUpToday;
    private long expiredPickups;
    private long completedPickupsToday;
}
