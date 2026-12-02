package com.library.fine.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.library.fine.entity.*;

public interface FineRepository extends JpaRepository<Fine, Integer> {
    java.util.Optional<Fine> findByLoanItemId(Integer loanItemId);
    java.util.List<Fine> findByMemberIdInAndStatusIn(java.util.List<Integer> memberIds, java.util.List<Status> statuses);
    java.util.List<Fine> findByLoanItemIdIn(java.util.List<Integer> loanItemIds);
    java.util.List<Fine> findByLoanItemIdInAndStatusNot(java.util.List<Integer> loanItemIds, Status status);
}
