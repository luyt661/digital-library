package com.library.catalog.mapper;
import com.library.catalog.dto.*;
import com.library.catalog.entity.*;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface BookCopyMapper {
    @Mapping(source = "book.bookId", target = "bookId") BookCopyDto toDto(BookCopy entity);
    BookCopy toEntity(BookCopyDto dto);
}
