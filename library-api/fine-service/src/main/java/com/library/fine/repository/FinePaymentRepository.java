package com.library.fine.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.library.fine.entity.*;

public interface FinePaymentRepository extends JpaRepository<FinePayment, Integer> {
    java.util.List<FinePayment> findByTransactionReference(String transactionReference);
}
