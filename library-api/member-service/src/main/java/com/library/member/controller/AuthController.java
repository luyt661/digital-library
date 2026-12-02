package com.library.member.controller;

import com.library.member.dto.request.EmailLoginRequest;
import com.library.member.dto.request.RegisterRequest;
import com.library.member.dto.response.AuthResponse;
import com.library.member.dto.GoogleLoginRequest;
import com.library.member.entity.Member;
import com.library.member.repository.MemberRepository;
import com.library.member.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final MemberRepository memberRepository;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody EmailLoginRequest request) {
        AuthResponse response = authService.loginWithEmail(request.getEmail(), request.getPassword());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/google")
    public ResponseEntity<AuthResponse> googleLogin(@RequestBody GoogleLoginRequest request) {
        AuthResponse response = authService.authenticateWithGoogle(request.getIdToken());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getCurrentUser(Authentication authentication) {
        String email = authentication.getName();
        Member member = memberRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Map<String, Object> profile = new HashMap<>();
        profile.put("memberId", member.getMemberId());
        profile.put("membershipNumber", member.getMembershipNumber());
        profile.put("email", member.getEmail());
        profile.put("role", member.getRole().name());
        profile.put("status", member.getStatus().name());
        if (member.getProfile() != null) {
            profile.put("fullName", member.getProfile().getFullName());
            profile.put("avatarUrl", member.getProfile().getAvatarUrl());
        }
        return ResponseEntity.ok(profile);
    }
}
