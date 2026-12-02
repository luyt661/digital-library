package com.library.member.dto.response;

import com.library.member.entity.Role;
import com.library.member.entity.Status;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class MemberProfileResponse {

    private Integer memberId;
    private String membershipNumber;
    private String email;
    private Role role;
    private Status status;
    private Integer maxActiveLoans;
    private LocalDateTime joinedAt;
    private String fullName;
    private LocalDate dateOfBirth;
    private String phone;
    private String avatarUrl;
    private String gender;
}
