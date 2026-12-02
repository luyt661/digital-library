package com.library.catalog.dto;
import lombok.Data;

@Data
public class CategoryDto {
    private Integer categoryId;
     private String name;
     private String description;
     private String icon;
     private String status;
    
}
