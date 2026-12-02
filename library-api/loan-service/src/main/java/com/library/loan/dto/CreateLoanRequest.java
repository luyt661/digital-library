package com.library.loan.dto;
import lombok.Data;
import java.util.List;
@Data
public class CreateLoanRequest {
    private Integer memberId;
    private List<Integer> bookIds; // Books to borrow
}
