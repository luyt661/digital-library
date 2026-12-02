package com.library.catalog.dto;
import lombok.Data;

@Data
public class BookCopyDto {
    private Integer copyId;
     private Integer bookId;
     private String barcode;
     private String shelfCode;
     private String status;
     private String conditionStatus;
     private java.time.LocalDateTime createdAt;
     private java.time.LocalDateTime updatedAt;
    
}
