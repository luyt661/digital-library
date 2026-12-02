package com.library.member.service;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.library.member.dto.request.RegisterRequest;
import com.library.member.dto.response.AuthResponse;
import com.library.member.dto.response.AuthUserResponse;
import com.library.member.entity.Member;
import com.library.member.entity.MemberProfile;
import com.library.member.entity.Role;
import com.library.member.entity.Status;
import com.library.member.exception.AccountNotActiveException;
import com.library.member.exception.DuplicateEmailException;
import com.library.member.exception.GoogleAuthenticationException;
import com.library.member.exception.InvalidCredentialsException;
import com.library.member.repository.MemberRepository;
import com.library.member.security.JwtService;
import com.library.member.util.MembershipNumberGenerator;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.Optional;
@Service
@RequiredArgsConstructor
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final MemberRepository memberRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final MembershipNumberGenerator membershipNumberGenerator;

    @Value("${app.google.client-id}")
    private String googleClientId;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase();

        if (memberRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateEmailException("Email da duoc su dung");
        }

        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new IllegalArgumentException("Mat khau xac nhan khong khop");
        }

        Member member = Member.builder()
                .membershipNumber(membershipNumberGenerator.generate())
                .email(email)
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.MEMBER)
                .status(Status.ACTIVE)
                .maxActiveLoans(5)
                .googleSub(null)
                .build();

        MemberProfile profile = MemberProfile.builder()
                .member(member)
                .fullName(request.getFullName().trim())
                .build();

        member.setProfile(profile);

        Member saved = memberRepository.save(member);

        String jwt = jwtService.generateToken(saved);
        return buildAuthResponse(jwt, saved);
    }

    @Transactional
    public AuthResponse loginWithEmail(String email, String password) {
        String normalizedEmail = email.trim().toLowerCase();

        Member member = memberRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new InvalidCredentialsException("Email hoac mat khau khong chinh xac"));

        if (member.getPassword() == null) {
            throw new InvalidCredentialsException("Tai khoan nay chi ho tro dang nhap bang Google");
        }

        if (!passwordEncoder.matches(password, member.getPassword())) {
            throw new InvalidCredentialsException("Email hoac mat khau khong chinh xac");
        }

        if (!Status.ACTIVE.equals(member.getStatus())) {
            log.warn("Non-active user {} attempted email login with status {}", member.getEmail(), member.getStatus());
            throw new AccountNotActiveException("Tai khoan khong hoat dong: " + member.getStatus().name().toLowerCase());
        }

        String jwt = jwtService.generateToken(member);
        return buildAuthResponse(jwt, member);
    }

    @Transactional
    public AuthResponse authenticateWithGoogle(String idTokenString) {
        GoogleIdToken idToken = verifyGoogleToken(idTokenString);

        GoogleIdToken.Payload payload = idToken.getPayload();
        String googleSub = payload.getSubject();
        String email = payload.getEmail();
        Boolean emailVerified = payload.getEmailVerified();
        String name = (String) payload.get("name");
        String pictureUrl = (String) payload.get("picture");

        if (emailVerified == null || !emailVerified) {
            throw new GoogleAuthenticationException("Google email chua duoc xac minh");
        }

        Member member = findOrCreateMember(googleSub, email, name, pictureUrl);

        if (!Status.ACTIVE.equals(member.getStatus())) {
            log.warn("User {} attempted Google login with status {}", member.getEmail(), member.getStatus());
            throw new AccountNotActiveException("Tai khoan khong hoat dong: " + member.getStatus().name().toLowerCase());
        }

        String jwt = jwtService.generateToken(member);
        return buildAuthResponse(jwt, member);
    }

    private GoogleIdToken verifyGoogleToken(String idTokenString) {
        try {
            GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(
                    new NetHttpTransport(), new GsonFactory())
                    .setAudience(Collections.singletonList(googleClientId))
                    .build();

            GoogleIdToken idToken = verifier.verify(idTokenString);
            if (idToken == null) {
                throw new GoogleAuthenticationException("Google ID token khong hop le");
            }
            return idToken;
        } catch (GoogleAuthenticationException e) {
            throw e;
        } catch (Exception e) {
            log.error("Google token verification failed: {}", e.getMessage());
            throw new GoogleAuthenticationException("Xac minh Google that bai", e);
        }
    }

    private Member findOrCreateMember(String googleSub, String email, String name, String pictureUrl) {
        Optional<Member> byGoogleSub = memberRepository.findByGoogleSub(googleSub);
        if (byGoogleSub.isPresent()) {
            Member member = byGoogleSub.get();
            updateProfileIfNeeded(member, name, pictureUrl);
            return memberRepository.save(member);
        }

        Optional<Member> byEmail = memberRepository.findByEmailIgnoreCase(email);
        if (byEmail.isPresent()) {
            Member member = byEmail.get();
            if (member.getGoogleSub() != null && !member.getGoogleSub().equals(googleSub)) {
                throw new GoogleAuthenticationException(
                        "Email nay da duoc lien ket voi tai khoan Google khac");
            }
            member.setGoogleSub(googleSub);
            updateProfileIfNeeded(member, name, pictureUrl);
            return memberRepository.save(member);
        }

        return createNewGoogleMember(googleSub, email, name, pictureUrl);
    }

    private void updateProfileIfNeeded(Member member, String name, String pictureUrl) {
        MemberProfile profile = member.getProfile();
        if (profile == null) {
            profile = MemberProfile.builder()
                    .member(member)
                    .fullName(name)
                    .avatarUrl(pictureUrl)
                    .build();
            member.setProfile(profile);
            return;
        }
        if (name != null && !name.equals(profile.getFullName())) {
            profile.setFullName(name);
        }
        if (pictureUrl != null && !pictureUrl.equals(profile.getAvatarUrl())) {
            profile.setAvatarUrl(pictureUrl);
        }
    }

    private Member createNewGoogleMember(String sub, String email, String name, String pictureUrl) {
        Member member = Member.builder()
                .membershipNumber(membershipNumberGenerator.generate())
                .email(email)
                .password(null)
                .role(Role.MEMBER)
                .status(Status.ACTIVE)
                .googleSub(sub)
                .build();

        MemberProfile profile = MemberProfile.builder()
                .member(member)
                .fullName(name)
                .avatarUrl(pictureUrl)
                .build();

        member.setProfile(profile);
        return memberRepository.save(member);
    }

    private AuthResponse buildAuthResponse(String jwt, Member member) {
        AuthUserResponse userResponse = AuthUserResponse.builder()
                .memberId(member.getMemberId())
                .membershipNumber(member.getMembershipNumber())
                .email(member.getEmail())
                .fullName(member.getProfile() != null ? member.getProfile().getFullName() : null)
                .avatarUrl(member.getProfile() != null ? member.getProfile().getAvatarUrl() : null)
                .build();

        return AuthResponse.of(jwt, member.getRole().name(), userResponse);
    }
}
