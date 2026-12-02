package com.library.member.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;

@Data
public class UpdateMemberProfileRequest {

    @NotBlank(message = "Full name is required")
    @Size(min = 2, max = 100, message = "Full name must contain 2 to 100 characters")
    private String fullName;

    @Size(max = 30, message = "Phone number must not exceed 30 characters")
    @Pattern(
            regexp = "^$|^[0-9+() .-]{7,30}$",
            message = "Phone number contains unsupported characters"
    )
    private String phone;

    @Past(message = "Date of birth must be in the past")
    private LocalDate dateOfBirth;

    @Pattern(
            regexp = "^$|^(MALE|FEMALE|OTHER|PREFER_NOT_TO_SAY)$",
            message = "Gender must be MALE, FEMALE, OTHER, or PREFER_NOT_TO_SAY"
    )
    private String gender;
}
