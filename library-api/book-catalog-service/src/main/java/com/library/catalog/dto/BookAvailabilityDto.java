package com.library.catalog.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookAvailabilityDto {
    private Integer bookId;
    private Long totalCopies;
    private Long availableCopies;
}
