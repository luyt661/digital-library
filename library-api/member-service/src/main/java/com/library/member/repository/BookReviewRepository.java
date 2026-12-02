package com.library.member.repository;

import com.library.member.entity.BookReview;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BookReviewRepository extends JpaRepository<BookReview, Integer> {
    Page<BookReview> findByBookIdOrderByCreatedAtDesc(Integer bookId, Pageable pageable);

    List<BookReview> findByBookId(Integer bookId);

    Optional<BookReview> findByMember_MemberIdAndBookId(Integer memberId, Integer bookId);
}
