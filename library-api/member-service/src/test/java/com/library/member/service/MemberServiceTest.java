package com.library.member.service;

import com.library.member.dto.request.ChangePasswordRequest;
import com.library.member.dto.request.UpdateMemberProfileRequest;
import com.library.member.dto.response.MemberProfileResponse;
import com.library.member.entity.Member;
import com.library.member.entity.MemberProfile;
import com.library.member.entity.Role;
import com.library.member.entity.Status;
import com.library.member.repository.MemberProfileRepository;
import com.library.member.repository.MemberRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MemberServiceTest {

    @Mock
    private MemberRepository memberRepository;

    @Mock
    private MemberProfileRepository memberProfileRepository;

    @Mock
    private AvatarStorageService avatarStorageService;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private MemberService memberService;

    private Member member;

    @BeforeEach
    void setUp() {
        member = Member.builder()
                .memberId(7)
                .membershipNumber("MEM-159A9A51")
                .email("member@example.com")
                .role(Role.MEMBER)
                .status(Status.ACTIVE)
                .maxActiveLoans(5)
                .joinedAt(LocalDateTime.of(2026, 7, 1, 9, 30))
                .build();
        MemberProfile profile = MemberProfile.builder()
                .memberId(7)
                .member(member)
                .fullName("Old Name")
                .phone("0900000000")
                .gender("OTHER")
                .build();
        member.setProfile(profile);
    }

    @Test
    void getCurrentProfileReturnsPersonalAndMembershipFields() {
        when(memberRepository.findByEmailIgnoreCase("member@example.com"))
                .thenReturn(Optional.of(member));

        MemberProfileResponse response =
                memberService.getCurrentProfile("member@example.com");

        assertEquals(7, response.getMemberId());
        assertEquals("MEM-159A9A51", response.getMembershipNumber());
        assertEquals("member@example.com", response.getEmail());
        assertEquals(Role.MEMBER, response.getRole());
        assertEquals(Status.ACTIVE, response.getStatus());
        assertEquals(5, response.getMaxActiveLoans());
        assertEquals("Old Name", response.getFullName());
        assertEquals("0900000000", response.getPhone());
        assertEquals("OTHER", response.getGender());
    }

    @Test
    void updateCurrentProfileChangesOnlyPersonalFields() {
        when(memberRepository.findByEmailIgnoreCase("member@example.com"))
                .thenReturn(Optional.of(member));
        when(memberProfileRepository.save(member.getProfile()))
                .thenReturn(member.getProfile());

        UpdateMemberProfileRequest request = new UpdateMemberProfileRequest();
        request.setFullName("New Member Name");
        request.setPhone("+84 912 345 678");
        request.setDateOfBirth(LocalDate.of(2001, 5, 12));
        request.setGender("FEMALE");

        MemberProfileResponse response =
                memberService.updateCurrentProfile("member@example.com", request);

        assertEquals("New Member Name", response.getFullName());
        assertEquals("+84 912 345 678", response.getPhone());
        assertEquals(LocalDate.of(2001, 5, 12), response.getDateOfBirth());
        assertEquals("FEMALE", response.getGender());
        assertEquals("member@example.com", response.getEmail());
        assertEquals(Role.MEMBER, response.getRole());
        assertEquals("MEM-159A9A51", response.getMembershipNumber());
        assertSame(member.getProfile(), member.getProfile().getMember().getProfile());
        verify(memberProfileRepository).save(member.getProfile());
    }

    @Test
    void updateAvatarStoresGeneratedUrlAndDeletesPreviousManagedFile() {
        member.getProfile().setAvatarUrl(
                "/api/members/avatars/11111111-1111-1111-1111-111111111111.jpg"
        );
        when(memberRepository.findByEmailIgnoreCase("member@example.com"))
                .thenReturn(Optional.of(member));
        when(avatarStorageService.store(any()))
                .thenReturn("22222222-2222-2222-2222-222222222222.png");
        when(memberProfileRepository.saveAndFlush(member.getProfile()))
                .thenReturn(member.getProfile());
        MockMultipartFile file =
                new MockMultipartFile("file", "new.png", "image/png", new byte[] {1});

        MemberProfileResponse response =
                memberService.updateAvatar("member@example.com", file);

        assertTrue(response.getAvatarUrl().endsWith(
                "22222222-2222-2222-2222-222222222222.png"
        ));
        verify(avatarStorageService).delete(
                "11111111-1111-1111-1111-111111111111.jpg"
        );
    }

    @Test
    void changePasswordEncodesAndSavesWhenCurrentPasswordMatches() {
        member.setPassword("old-hash");
        when(memberRepository.findByEmailIgnoreCase("member@example.com"))
                .thenReturn(Optional.of(member));
        when(passwordEncoder.matches("oldPass123", "old-hash"))
                .thenReturn(true);
        when(passwordEncoder.encode("newPass456"))
                .thenReturn("new-hash");

        ChangePasswordRequest request = new ChangePasswordRequest();
        request.setCurrentPassword("oldPass123");
        request.setNewPassword("newPass456");

        memberService.changePassword("member@example.com", request);

        assertEquals("new-hash", member.getPassword());
        verify(memberRepository).save(member);
    }

    @Test
    void changePasswordThrowsWhenCurrentPasswordDoesNotMatch() {
        member.setPassword("old-hash");
        when(memberRepository.findByEmailIgnoreCase("member@example.com"))
                .thenReturn(Optional.of(member));
        when(passwordEncoder.matches("wrongPass", "old-hash"))
                .thenReturn(false);

        ChangePasswordRequest request = new ChangePasswordRequest();
        request.setCurrentPassword("wrongPass");
        request.setNewPassword("newPass456");

        assertThrows(IllegalArgumentException.class, () ->
                memberService.changePassword("member@example.com", request)
        );
    }
}
