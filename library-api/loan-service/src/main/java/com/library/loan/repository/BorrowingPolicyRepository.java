package com.library.loan.repository;
import com.library.loan.entity.BorrowingPolicy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BorrowingPolicyRepository extends JpaRepository<BorrowingPolicy, Integer> {
    List<BorrowingPolicy> findByIsActiveTrue();
}
