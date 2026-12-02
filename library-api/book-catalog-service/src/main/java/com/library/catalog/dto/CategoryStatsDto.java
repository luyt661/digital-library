package com.library.catalog.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CategoryStatsDto {
    private Integer categoryId;
    private String categoryName;
    private Long bookCount;
    private String icon;
}
