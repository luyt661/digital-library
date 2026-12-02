package com.library.member.dto;
import com.library.member.entity.Role;
import com.library.member.entity.Status;
import lombok.Data;
@Data
public class MemberDto {
    private Integer memberId;
    private String membershipNumber;
    private String email;
    private Role role;
    private Status status;
    private String fullName;
}
