package com.library.catalog.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.library.catalog.entity.*;
import java.util.List;

@Repository
public interface AuthorRepository extends JpaRepository<Author, Integer> {
    boolean existsByFullNameIgnoreCase(String fullName);
}
