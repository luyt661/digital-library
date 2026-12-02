package com.library.member.repository;

import com.library.member.entity.Member;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MemberRepository extends JpaRepository<Member, Integer> {

    Optional<Member> findByGoogleSub(String googleSub);

    Optional<Member> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    long countByRoleAndStatus(com.library.member.entity.Role role, com.library.member.entity.Status status);
    
    long countByStatus(com.library.member.entity.Status status);

    @org.springframework.data.jpa.repository.Query("SELECT m FROM Member m LEFT JOIN m.profile p " +
            "WHERE (:role IS NULL OR m.role = :role) " +
            "AND (:status IS NULL OR m.status = :status) " +
            "AND (:search = '' OR " +
            "LOWER(m.email) LIKE LOWER(CAST(:search AS string)) OR " +
            "LOWER(m.membershipNumber) LIKE LOWER(CAST(:search AS string)) OR " +
            "LOWER(p.fullName) LIKE LOWER(CAST(:search AS string)))")
    org.springframework.data.domain.Page<Member> findByFilters(
            @org.springframework.data.repository.query.Param("search") String search,
            @org.springframework.data.repository.query.Param("role") com.library.member.entity.Role role,
            @org.springframework.data.repository.query.Param("status") com.library.member.entity.Status status,
            org.springframework.data.domain.Pageable pageable
    );

    @org.springframework.data.jpa.repository.Query("SELECT m.memberId FROM Member m LEFT JOIN m.profile p " +
            "WHERE LOWER(m.membershipNumber) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "OR LOWER(p.fullName) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    java.util.List<Integer> findMemberIdsByKeyword(@org.springframework.data.repository.query.Param("keyword") String keyword);
}
