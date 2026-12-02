package com.library.loan.dto.borrowrequest;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AssignCopyDto {
    @NotNull(message = "Copy ID is required")
    private Integer copyId;
}
