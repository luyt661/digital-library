package com.library.loan.mapper;
import com.library.loan.dto.*;
import com.library.loan.entity.*;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface LoanMapper {
    LoanDto toDto(Loan entity);
    LoanItemDto toItemDto(LoanItem entity);
}
