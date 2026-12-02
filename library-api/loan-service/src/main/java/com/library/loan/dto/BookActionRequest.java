package com.library.loan.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class BookActionRequest {
    @NotNull
    private Integer bookId;
}
