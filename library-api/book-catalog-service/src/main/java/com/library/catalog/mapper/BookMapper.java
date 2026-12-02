package com.library.catalog.mapper;
import com.library.catalog.dto.*;
import com.library.catalog.entity.*;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface BookMapper {
    @Mapping(source = "author.authorId", target = "authorId")
    @Mapping(source = "author.fullName", target = "authorName")
    @Mapping(source = "publisher.publisherId", target = "publisherId")
    @Mapping(source = "category.categoryId", target = "categoryId")
    @Mapping(source = "category.name", target = "categoryName")
    BookDto toDto(Book entity);
    Book toEntity(BookDto dto);
}
