package com.library.catalog.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.library.catalog.entity.*;
import java.util.List;

public interface PublisherRepository extends JpaRepository<Publisher, Integer> {
    boolean existsByNameIgnoreCase(String name);
}
