package com.library.member.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthUserResponse {

    private Integer memberId;
    private String membershipNumber;
    private String email;
    private String fullName;
    private String avatarUrl;
}
