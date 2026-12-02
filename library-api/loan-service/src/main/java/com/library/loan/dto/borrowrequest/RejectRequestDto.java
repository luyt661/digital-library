package com.library.loan.dto.borrowrequest;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class RejectRequestDto {
    @NotBlank(message = "Rejection reason is required")
    private String reason;
}
