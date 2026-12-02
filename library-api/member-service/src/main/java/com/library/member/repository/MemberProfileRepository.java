package com.library.member.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.library.member.entity.*;

import java.util.List;

public interface MemberProfileRepository extends JpaRepository<MemberProfile, Integer> {
    List<MemberProfile> findByMemberIdIn(List<Integer> ids);
}
