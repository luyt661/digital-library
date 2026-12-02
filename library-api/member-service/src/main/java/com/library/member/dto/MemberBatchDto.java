package com.library.member.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MemberBatchDto {
    private Integer memberId;
    private String fullName;
    private String membershipNumber;
    private String avatarUrl;
}
