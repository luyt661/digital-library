package com.library.catalog.mapper;
import com.library.catalog.dto.*;
import com.library.catalog.entity.*;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface AuthorMapper {
    AuthorDto toDto(Author entity); Author toEntity(AuthorDto dto);
}
