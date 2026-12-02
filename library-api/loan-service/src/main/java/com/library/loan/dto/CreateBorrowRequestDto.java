package com.library.loan.dto;

import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

import java.util.List;

@Data
public class CreateBorrowRequestDto {
    @NotEmpty(message = "Book IDs list cannot be empty")
    private List<Integer> bookIds;
}
