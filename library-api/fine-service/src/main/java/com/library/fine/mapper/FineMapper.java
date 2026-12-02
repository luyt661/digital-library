package com.library.fine.mapper;
import com.library.fine.dto.*;
import com.library.fine.entity.*;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface FineMapper {
    FinePolicyDto toDto(FinePolicy entity);
    FinePolicy toEntity(FinePolicyDto dto);
    
    @Mapping(source = "policy.policyId", target = "policyId")
    FineDto toDto(Fine entity);
    
    FinePaymentDto toDto(FinePayment entity);
}
