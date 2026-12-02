package com.library.loan.dto;

import jakarta.validation.constraints.NotEmpty;
import lombok.Data;
import java.util.Map;

@Data
public class ApproveRequestDto {
    // Maps loanItemId -> copyId
    @NotEmpty(message = "Copy assignments are required for physical books")
    private Map<Integer, Integer> copyAssignments;
}
