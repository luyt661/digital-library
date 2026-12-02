package com.library.catalog.dto;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CatalogDashboardStatsDto {
    private long totalBooks;
    private long physicalBooks;
    private long digitalBooks;
    private long availableCopies;
}
