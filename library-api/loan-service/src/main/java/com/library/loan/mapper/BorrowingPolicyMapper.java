package com.library.loan.mapper;
import com.library.loan.dto.BorrowingPolicyDto;
import com.library.loan.entity.BorrowingPolicy;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface BorrowingPolicyMapper {
    BorrowingPolicyDto toDto(BorrowingPolicy entity);
    BorrowingPolicy toEntity(BorrowingPolicyDto dto);
}
