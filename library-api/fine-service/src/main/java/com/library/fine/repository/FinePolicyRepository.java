package com.library.fine.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.library.fine.entity.*;

public interface FinePolicyRepository extends JpaRepository<FinePolicy, Integer> {
    java.util.List<FinePolicy> findByIsActiveTrue();
}
