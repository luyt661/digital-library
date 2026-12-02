package com.library.fine.dto;
import lombok.Data;
@Data
public class CreateFineRequest {
    private Integer loanItemId;
     private Integer memberId;
     private Integer overdueDays;
    
}
