package com.library.catalog.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookCopyRegistrationDto {
    private String barcode;
    private String shelf;
    private String condition;
}
