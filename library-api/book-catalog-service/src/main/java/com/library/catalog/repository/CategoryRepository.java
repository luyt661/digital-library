package com.library.catalog.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.library.catalog.entity.*;
import java.util.List;

import org.springframework.data.jpa.repository.Query;
import com.library.catalog.dto.CategoryStatsDto;

public interface CategoryRepository extends JpaRepository<Category, Integer> {
    boolean existsByNameIgnoreCase(String name);

    @Query("SELECT new com.library.catalog.dto.CategoryStatsDto(c.categoryId, c.name, COUNT(b.bookId), c.icon) " +
           "FROM Category c LEFT JOIN c.books b GROUP BY c.categoryId, c.name, c.icon ORDER BY COUNT(b.bookId) DESC")
    List<CategoryStatsDto> getCategoryStats();
}
