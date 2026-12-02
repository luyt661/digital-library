package com.library.catalog.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CatalogSearchDto {
    private String search;
    private String type;
    private Integer categoryId;
    private String status;
}
