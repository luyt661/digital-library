package com.library.catalog.dto;

import lombok.Data;

@Data
public class BookCopyUpdateDto {
    private String shelf;
    private String condition;
    private String status;
}
