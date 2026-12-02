package com.library.member.repository;

import com.library.member.entity.MemberWishlist;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MemberWishlistRepository extends JpaRepository<MemberWishlist, Integer> {
    boolean existsByMember_MemberIdAndBookId(Integer memberId, Integer bookId);

    Optional<MemberWishlist> findByMember_MemberIdAndBookId(Integer memberId, Integer bookId);

    List<MemberWishlist> findByMember_MemberIdOrderByCreatedAtDesc(Integer memberId);
}
