package com.library.catalog.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class IsbnCheckResponseDto {
    private boolean exists;
    private AdminBookDto bookDetails;
}
