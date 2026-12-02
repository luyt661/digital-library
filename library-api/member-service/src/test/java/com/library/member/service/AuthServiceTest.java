package com.library.member.service;

import com.library.member.dto.request.RegisterRequest;
import com.library.member.dto.response.AuthResponse;
import com.library.member.entity.Member;
import com.library.member.entity.Role;
import com.library.member.entity.Status;
import com.library.member.exception.AccountNotActiveException;
import com.library.member.exception.DuplicateEmailException;
import com.library.member.exception.InvalidCredentialsException;
import com.library.member.repository.MemberRepository;
import com.library.member.security.JwtService;
import com.library.member.util.MembershipNumberGenerator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private MemberRepository memberRepository;

    @Mock
    private JwtService jwtService;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private MembershipNumberGenerator membershipNumberGenerator;

    @InjectMocks
    private AuthService authService;

    private RegisterRequest registerRequest;

    @BeforeEach
    void setUp() {
        registerRequest = new RegisterRequest();
        registerRequest.setFullName("Nguyen Van A");
        registerRequest.setEmail("user@test.com");
        registerRequest.setPassword("Password@123");
        registerRequest.setConfirmPassword("Password@123");
    }

    @Test
    @DisplayName("Register - success")
    void register_success() {
        when(memberRepository.existsByEmailIgnoreCase("user@test.com")).thenReturn(false);
        when(passwordEncoder.encode("Password@123")).thenReturn("$2a$10$encoded");
        when(membershipNumberGenerator.generate()).thenReturn("MEM-00000001");
        when(memberRepository.save(any(Member.class))).thenAnswer(inv -> {
            Member m = inv.getArgument(0);
            m.setMemberId(1);
            return m;
        });
        when(jwtService.generateToken(any(Member.class))).thenReturn("jwt-token");

        AuthResponse response = authService.register(registerRequest);

        assertNotNull(response);
        assertEquals("jwt-token", response.getAccessToken());
        assertEquals("Bearer", response.getTokenType());
        assertEquals("MEMBER", response.getRole());
        assertNotNull(response.getUser());
        assertEquals("user@test.com", response.getUser().getEmail());
        assertEquals("Nguyen Van A", response.getUser().getFullName());

        verify(memberRepository).save(any(Member.class));
    }

    @Test
    @DisplayName("Register - duplicate email throws DuplicateEmailException")
    void register_duplicateEmail() {
        when(memberRepository.existsByEmailIgnoreCase("user@test.com")).thenReturn(true);

        DuplicateEmailException ex = assertThrows(DuplicateEmailException.class,
                () -> authService.register(registerRequest));
        assertEquals("Email da duoc su dung", ex.getMessage());
    }

    @Test
    @DisplayName("Register - password and confirmPassword mismatch")
    void register_passwordMismatch() {
        when(memberRepository.existsByEmailIgnoreCase("user@test.com")).thenReturn(false);
        registerRequest.setConfirmPassword("DifferentPassword@1");

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> authService.register(registerRequest));
        assertTrue(ex.getMessage().contains("Mat khau xac nhan khong khop"));
    }

    @Test
    @DisplayName("Login with email - success")
    void loginWithEmail_success() {
        Member member = Member.builder()
                .memberId(1)
                .email("user@test.com")
                .password("$2a$10$encoded")
                .role(Role.MEMBER)
                .status(Status.ACTIVE)
                .membershipNumber("MEM-00000001")
                .build();

        when(memberRepository.findByEmailIgnoreCase("user@test.com")).thenReturn(Optional.of(member));
        when(passwordEncoder.matches("Password@123", "$2a$10$encoded")).thenReturn(true);
        when(jwtService.generateToken(member)).thenReturn("jwt-token");

        AuthResponse response = authService.loginWithEmail("user@test.com", "Password@123");

        assertNotNull(response);
        assertEquals("jwt-token", response.getAccessToken());
        assertEquals("MEMBER", response.getRole());
    }

    @Test
    @DisplayName("Login with email - wrong password")
    void loginWithEmail_wrongPassword() {
        Member member = Member.builder()
                .memberId(1)
                .email("user@test.com")
                .password("$2a$10$encoded")
                .role(Role.MEMBER)
                .status(Status.ACTIVE)
                .build();

        when(memberRepository.findByEmailIgnoreCase("user@test.com")).thenReturn(Optional.of(member));
        when(passwordEncoder.matches("WrongPassword", "$2a$10$encoded")).thenReturn(false);

        InvalidCredentialsException ex = assertThrows(InvalidCredentialsException.class,
                () -> authService.loginWithEmail("user@test.com", "WrongPassword"));
        assertEquals("Email hoac mat khau khong chinh xac", ex.getMessage());
    }

    @Test
    @DisplayName("Login with email - email not found")
    void loginWithEmail_emailNotFound() {
        when(memberRepository.findByEmailIgnoreCase("notfound@test.com")).thenReturn(Optional.empty());

        InvalidCredentialsException ex = assertThrows(InvalidCredentialsException.class,
                () -> authService.loginWithEmail("notfound@test.com", "Password@123"));
        assertEquals("Email hoac mat khau khong chinh xac", ex.getMessage());
    }

    @Test
    @DisplayName("Login with email - account has no password (Google-only)")
    void loginWithEmail_noPassword() {
        Member member = Member.builder()
                .memberId(1)
                .email("user@test.com")
                .password(null)
                .role(Role.MEMBER)
                .status(Status.ACTIVE)
                .build();

        when(memberRepository.findByEmailIgnoreCase("user@test.com")).thenReturn(Optional.of(member));

        InvalidCredentialsException ex = assertThrows(InvalidCredentialsException.class,
                () -> authService.loginWithEmail("user@test.com", "Password@123"));
        assertTrue(ex.getMessage().contains("Google"));
    }

    @Test
    @DisplayName("Login with email - account not ACTIVE")
    void loginWithEmail_notActive() {
        Member member = Member.builder()
                .memberId(1)
                .email("user@test.com")
                .password("$2a$10$encoded")
                .role(Role.MEMBER)
                .status(Status.INACTIVE)
                .build();

        when(memberRepository.findByEmailIgnoreCase("user@test.com")).thenReturn(Optional.of(member));
        when(passwordEncoder.matches("Password@123", "$2a$10$encoded")).thenReturn(true);

        assertThrows(AccountNotActiveException.class,
                () -> authService.loginWithEmail("user@test.com", "Password@123"));
    }

    @Test
    @DisplayName("Register - email normalized to lowercase")
    void register_emailNormalized() {
        registerRequest.setEmail("User@Test.COM");
        when(memberRepository.existsByEmailIgnoreCase("user@test.com")).thenReturn(false);
        when(passwordEncoder.encode("Password@123")).thenReturn("$2a$10$encoded");
        when(membershipNumberGenerator.generate()).thenReturn("MEM-00000001");
        when(memberRepository.save(any(Member.class))).thenAnswer(inv -> {
            Member m = inv.getArgument(0);
            m.setMemberId(1);
            return m;
        });
        when(jwtService.generateToken(any(Member.class))).thenReturn("jwt-token");

        AuthResponse response = authService.register(registerRequest);

        assertEquals("user@test.com", response.getUser().getEmail());
    }

    @Test
    @DisplayName("Register - password is BCrypt encoded")
    void register_passwordEncoded() {
        when(memberRepository.existsByEmailIgnoreCase("user@test.com")).thenReturn(false);
        when(passwordEncoder.encode("Password@123")).thenReturn("$2a$10$hashedPassword");
        when(membershipNumberGenerator.generate()).thenReturn("MEM-00000001");
        when(memberRepository.save(any(Member.class))).thenAnswer(inv -> {
            Member m = inv.getArgument(0);
            m.setMemberId(1);
            return m;
        });
        when(jwtService.generateToken(any(Member.class))).thenReturn("jwt-token");

        authService.register(registerRequest);

        verify(passwordEncoder).encode("Password@123");
        verify(memberRepository).save(argThat(member ->
                "$2a$10$hashedPassword".equals(member.getPassword())
        ));
    }
}
