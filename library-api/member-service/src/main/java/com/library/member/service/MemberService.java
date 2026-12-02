package com.library.member.service;

import com.library.member.dto.request.UpdateMemberProfileRequest;
import com.library.member.dto.request.BookReviewRequest;
import com.library.member.dto.response.BookReviewResponse;
import com.library.member.dto.response.BookReviewsResponse;
import com.library.member.dto.response.MemberProfileResponse;
import com.library.member.dto.response.WishlistStatusResponse;
import com.library.member.entity.BookReview;
import com.library.member.entity.Member;
import com.library.member.entity.MemberProfile;
import com.library.member.entity.MemberWishlist;
import com.library.member.repository.BookReviewRepository;
import com.library.member.repository.MemberProfileRepository;
import com.library.member.repository.MemberRepository;
import com.library.member.repository.MemberWishlistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.NoSuchElementException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class MemberService {

    private static final String AVATAR_URL_PREFIX = "/api/members/avatars/";

    private final MemberRepository memberRepository;
    private final MemberProfileRepository memberProfileRepository;
    private final MemberWishlistRepository memberWishlistRepository;
    private final BookReviewRepository bookReviewRepository;
    private final AvatarStorageService avatarStorageService;
    private final com.library.member.repository.MemberQuoteRepository memberQuoteRepository;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public MemberProfileResponse getCurrentProfile(String email) {
        return toResponse(requireMember(email));
    }

    @Transactional
    public MemberProfileResponse updateCurrentProfile(
            String email,
            UpdateMemberProfileRequest request
    ) {
        Member member = requireMember(email);
        MemberProfile profile = requireProfile(member);
        profile.setFullName(request.getFullName().trim());
        profile.setPhone(normalizeOptional(request.getPhone()));
        profile.setDateOfBirth(request.getDateOfBirth());
        profile.setGender(normalizeOptional(request.getGender()));
        memberProfileRepository.save(profile);
        return toResponse(member);
    }

    @Transactional
    public MemberProfileResponse updateAvatar(String email, MultipartFile file) {
        Member member = requireMember(email);
        MemberProfile profile = requireProfile(member);
        String previousAvatarUrl = profile.getAvatarUrl();
        String previousFileName = avatarFileName(profile.getAvatarUrl());
        String newFileName = avatarStorageService.store(file);
        profile.setAvatarUrl(AVATAR_URL_PREFIX + newFileName);
        try {
            memberProfileRepository.saveAndFlush(profile);
        } catch (RuntimeException exception) {
            profile.setAvatarUrl(previousAvatarUrl);
            avatarStorageService.delete(newFileName);
            throw exception;
        }
        avatarStorageService.delete(previousFileName);
        return toResponse(member);
    }

    @Transactional(readOnly = true)
    public WishlistStatusResponse getWishlistStatus(String email, Integer bookId) {
        Member member = requireMember(email);
        return new WishlistStatusResponse(
                bookId,
                memberWishlistRepository.existsByMember_MemberIdAndBookId(member.getMemberId(), bookId)
        );
    }

    @Transactional
    public WishlistStatusResponse addToWishlist(String email, Integer bookId) {
        Member member = requireMember(email);
        if (!memberWishlistRepository.existsByMember_MemberIdAndBookId(member.getMemberId(), bookId)) {
            memberWishlistRepository.save(MemberWishlist.builder()
                    .member(member)
                    .bookId(bookId)
                    .build());
        }
        return new WishlistStatusResponse(bookId, true);
    }

    @Transactional
    public WishlistStatusResponse removeFromWishlist(String email, Integer bookId) {
        Member member = requireMember(email);
        memberWishlistRepository.findByMember_MemberIdAndBookId(member.getMemberId(), bookId)
                .ifPresent(memberWishlistRepository::delete);
        return new WishlistStatusResponse(bookId, false);
    }

    @Transactional(readOnly = true)
    public List<Integer> getWishlist(String email) {
        Member member = requireMember(email);
        return memberWishlistRepository.findByMember_MemberIdOrderByCreatedAtDesc(member.getMemberId())
                .stream()
                .map(MemberWishlist::getBookId)
                .toList();
    }

    @Transactional(readOnly = true)
    public BookReviewsResponse getBookReviews(Integer bookId, int page, int size) {
        List<BookReview> allReviews = bookReviewRepository.findByBookId(bookId);
        var reviewPage = bookReviewRepository.findByBookIdOrderByCreatedAtDesc(
                bookId,
                PageRequest.of(page, size)
        );

        Map<Integer, Long> distribution = new LinkedHashMap<>();
        for (int rating = 5; rating >= 1; rating--) {
            int currentRating = rating;
            distribution.put(
                    rating,
                    allReviews.stream().filter(review -> review.getRating() == currentRating).count()
            );
        }

        double average = allReviews.stream()
                .mapToInt(BookReview::getRating)
                .average()
                .orElse(0);

        return BookReviewsResponse.builder()
                .averageRating(Math.round(average * 10.0) / 10.0)
                .totalReviews(allReviews.size())
                .ratingDistribution(distribution)
                .reviews(reviewPage.getContent().stream().map(this::toReviewResponse).toList())
                .page(reviewPage.getNumber())
                .totalPages(reviewPage.getTotalPages())
                .build();
    }

    @Transactional
    public BookReviewResponse saveBookReview(
            String email,
            Integer bookId,
            BookReviewRequest request
    ) {
        Member member = requireMember(email);
        BookReview review = bookReviewRepository
                .findByMember_MemberIdAndBookId(member.getMemberId(), bookId)
                .orElseGet(() -> BookReview.builder()
                        .member(member)
                        .bookId(bookId)
                        .build());
        review.setRating(request.getRating());
        review.setComment(request.getComment().trim());
        return toReviewResponse(bookReviewRepository.save(review));
    }

    private Member requireMember(String email) {
        return memberRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new NoSuchElementException("Member profile not found"));
    }

    private MemberProfile requireProfile(Member member) {
        if (member.getProfile() != null) {
            return member.getProfile();
        }
        MemberProfile profile = MemberProfile.builder().member(member).build();
        member.setProfile(profile);
        return profile;
    }

    private String normalizeOptional(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }

    private String avatarFileName(String avatarUrl) {
        if (avatarUrl == null || !avatarUrl.startsWith(AVATAR_URL_PREFIX)) {
            return null;
        }
        return avatarUrl.substring(AVATAR_URL_PREFIX.length());
    }

    private MemberProfileResponse toResponse(Member member) {
        MemberProfile profile = member.getProfile();
        return MemberProfileResponse.builder()
                .memberId(member.getMemberId())
                .membershipNumber(member.getMembershipNumber())
                .email(member.getEmail())
                .role(member.getRole())
                .status(member.getStatus())
                .maxActiveLoans(member.getMaxActiveLoans())
                .joinedAt(member.getJoinedAt())
                .fullName(profile != null ? profile.getFullName() : null)
                .dateOfBirth(profile != null ? profile.getDateOfBirth() : null)
                .phone(profile != null ? profile.getPhone() : null)
                .avatarUrl(profile != null ? profile.getAvatarUrl() : null)
                .gender(profile != null ? profile.getGender() : null)
                .build();
    }

    private BookReviewResponse toReviewResponse(BookReview review) {
        MemberProfile profile = review.getMember().getProfile();
        return BookReviewResponse.builder()
                .reviewId(review.getReviewId())
                .memberId(review.getMember().getMemberId())
                .memberName(profile != null && profile.getFullName() != null
                        ? profile.getFullName()
                        : review.getMember().getEmail())
                .memberAvatar(profile != null ? profile.getAvatarUrl() : null)
                .rating(review.getRating())
                .comment(review.getComment())
                .createdAt(review.getCreatedAt())
                .updatedAt(review.getUpdatedAt())
                .build();
    }

    @Transactional(readOnly = true)
    public com.library.member.dto.MemberCountDto countMembers(com.library.member.entity.Role role, com.library.member.entity.Status status) {
        return new com.library.member.dto.MemberCountDto(memberRepository.countByRoleAndStatus(role, status));
    }

    @Transactional(readOnly = true)
    public com.library.member.dto.MemberDashboardStatsDto getDashboardMemberStats() {
        long total = memberRepository.count();
        long active = memberRepository.countByStatus(com.library.member.entity.Status.ACTIVE);
        long suspended = memberRepository.countByStatus(com.library.member.entity.Status.INACTIVE);
        return new com.library.member.dto.MemberDashboardStatsDto(total, active, suspended);
    }

    @Transactional(readOnly = true)
    public org.springframework.data.domain.Page<com.library.member.dto.MemberDto> getAdminMembers(
            String search, 
            com.library.member.entity.Role role, 
            com.library.member.entity.Status status, 
            org.springframework.data.domain.Pageable pageable) {
        String searchParam = (search != null && !search.trim().isEmpty()) ? "%" + search.trim() + "%" : "";
        return memberRepository.findByFilters(searchParam, role, status, pageable)
                .map(m -> {
                    com.library.member.dto.MemberDto dto = new com.library.member.dto.MemberDto();
                    dto.setMemberId(m.getMemberId());
                    dto.setMembershipNumber(m.getMembershipNumber());
                    dto.setEmail(m.getEmail());
                    dto.setRole(m.getRole());
                    dto.setStatus(m.getStatus());
                    if (m.getProfile() != null) dto.setFullName(m.getProfile().getFullName());
                    return dto;
                });
    }

    @Transactional(readOnly = true)
    public java.util.List<com.library.member.dto.MemberBatchDto> getMembersBatch(java.util.List<Integer> ids) {
        return memberRepository.findAllById(ids).stream()
                .map(m -> new com.library.member.dto.MemberBatchDto(
                        m.getMemberId(),
                        m.getProfile() != null ? m.getProfile().getFullName() : null,
                        m.getMembershipNumber(),
                        m.getProfile() != null ? m.getProfile().getAvatarUrl() : null
                ))
                .collect(java.util.stream.Collectors.toList());
    }

    @Transactional(readOnly = true)
    public java.util.List<Integer> searchMemberIds(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return java.util.Collections.emptyList();
        }
        return memberRepository.findMemberIdsByKeyword(keyword.trim());
    }

    @Transactional(readOnly = true)
    public MemberProfileResponse getMemberById(Integer id) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Member not found"));
        return toResponse(member);
    }

    @Transactional(readOnly = true)
    public com.library.member.dto.response.AdditionalReadingStatsDto getAdditionalReadingStats(String email) {
        Member member = requireMember(email);
        MemberProfile profile = requireProfile(member);
        
        long streak = profile.getCurrentStreak() != null ? profile.getCurrentStreak() : 0;
        long quotes = memberQuoteRepository.countByMember_MemberId(member.getMemberId());
        
        return new com.library.member.dto.response.AdditionalReadingStatsDto(streak, quotes);
    }

    @Transactional
    public void trackUserActivity(String email) {
        Member member = requireMember(email);
        MemberProfile profile = requireProfile(member);
        
        java.time.LocalDate today = java.time.LocalDate.now();
        java.time.LocalDate lastActivity = profile.getLastActivityDate();
        
        if (lastActivity == null || lastActivity.isBefore(today.minusDays(1))) {
            profile.setCurrentStreak(1);
        } else if (lastActivity.isEqual(today.minusDays(1))) {
            int currentStreak = profile.getCurrentStreak() != null ? profile.getCurrentStreak() : 0;
            profile.setCurrentStreak(currentStreak + 1);
        }
        
        profile.setLastActivityDate(today);
        memberProfileRepository.save(profile);
    }

    @Transactional
    public void changePassword(String email, com.library.member.dto.request.ChangePasswordRequest request) {
        Member member = requireMember(email);
        if (member.getPassword() != null && !passwordEncoder.matches(request.getCurrentPassword(), member.getPassword())) {
            throw new IllegalArgumentException("Mật khẩu hiện tại không chính xác");
        }
        member.setPassword(passwordEncoder.encode(request.getNewPassword()));
        memberRepository.save(member);
    }
}
