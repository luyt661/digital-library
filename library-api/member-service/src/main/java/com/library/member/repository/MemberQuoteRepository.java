package com.library.member.repository;

import com.library.member.entity.MemberQuote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MemberQuoteRepository extends JpaRepository<MemberQuote, Integer> {
    
    long countByMember_MemberId(Integer memberId);
    
    List<MemberQuote> findByMember_MemberIdOrderByCreatedAtDesc(Integer memberId);
}
