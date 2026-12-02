package com.library.member.controller;

import com.library.member.dto.request.UpdateMemberProfileRequest;
import com.library.member.dto.request.BookReviewRequest;
import com.library.member.dto.response.BookReviewResponse;
import com.library.member.dto.response.BookReviewsResponse;
import com.library.member.dto.response.MemberProfileResponse;
import com.library.member.dto.response.WishlistStatusResponse;
import com.library.member.service.AvatarStorageService;
import com.library.member.service.MemberService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.concurrent.TimeUnit;
import java.util.List;

@RestController
@RequestMapping("/api/members")
@RequiredArgsConstructor
public class MemberController {

    private final MemberService memberService;
    private final AvatarStorageService avatarStorageService;

    @GetMapping("/me")
    public MemberProfileResponse getCurrentProfile(Authentication authentication) {
        return memberService.getCurrentProfile(authentication.getName());
    }

    @PatchMapping("/me")
    public MemberProfileResponse updateCurrentProfile(
            Authentication authentication,
            @Valid @RequestBody UpdateMemberProfileRequest request
    ) {
        return memberService.updateCurrentProfile(authentication.getName(), request);
    }

    @PostMapping(value = "/me/avatar", consumes = "multipart/form-data")
    public MemberProfileResponse updateAvatar(
            Authentication authentication,
            @RequestParam("file") MultipartFile file
    ) {
        return memberService.updateAvatar(authentication.getName(), file);
    }

    @GetMapping("/me/additional-stats")
    public com.library.member.dto.response.AdditionalReadingStatsDto getAdditionalReadingStats(Authentication authentication) {
        return memberService.getAdditionalReadingStats(authentication.getName());
    }

    @PostMapping("/me/track-activity")
    public ResponseEntity<Void> trackUserActivity(Authentication authentication) {
        memberService.trackUserActivity(authentication.getName());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/me/password")
    public ResponseEntity<Void> changePassword(
            Authentication authentication,
            @Valid @RequestBody com.library.member.dto.request.ChangePasswordRequest request
    ) {
        memberService.changePassword(authentication.getName(), request);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/avatars/{fileName:.+}")
    public ResponseEntity<Resource> getAvatar(@PathVariable String fileName) {
        return ResponseEntity.ok()
                .contentType(avatarStorageService.mediaType(fileName))
                .cacheControl(CacheControl.maxAge(30, TimeUnit.DAYS).cachePublic())
                .body(avatarStorageService.load(fileName));
    }

    @GetMapping("/batch")
    public java.util.List<com.library.member.dto.MemberBatchDto> getMembersBatch(@RequestParam java.util.List<Integer> ids) {
        return memberService.getMembersBatch(ids);
    }

    @GetMapping("/search-ids")
    public java.util.List<Integer> searchMemberIds(@RequestParam String keyword) {
        return memberService.searchMemberIds(keyword);
    }

    @GetMapping("/me/wishlist")
    public List<Integer> getWishlist(Authentication authentication) {
        return memberService.getWishlist(authentication.getName());
    }

    @GetMapping("/me/wishlist/{bookId}")
    public WishlistStatusResponse getWishlistStatus(
            Authentication authentication,
            @PathVariable Integer bookId
    ) {
        return memberService.getWishlistStatus(authentication.getName(), bookId);
    }

    @PutMapping("/me/wishlist/{bookId}")
    public WishlistStatusResponse addToWishlist(
            Authentication authentication,
            @PathVariable Integer bookId
    ) {
        return memberService.addToWishlist(authentication.getName(), bookId);
    }

    @DeleteMapping("/me/wishlist/{bookId}")
    public WishlistStatusResponse removeFromWishlist(
            Authentication authentication,
            @PathVariable Integer bookId
    ) {
        return memberService.removeFromWishlist(authentication.getName(), bookId);
    }

    @GetMapping("/reviews/books/{bookId}")
    public BookReviewsResponse getBookReviews(
            @PathVariable Integer bookId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size
    ) {
        return memberService.getBookReviews(bookId, page, Math.min(Math.max(size, 1), 50));
    }

    @PostMapping("/reviews/books/{bookId}")
    public BookReviewResponse saveBookReview(
            Authentication authentication,
            @PathVariable Integer bookId,
            @Valid @RequestBody BookReviewRequest request
    ) {
        return memberService.saveBookReview(authentication.getName(), bookId, request);
    }

    @GetMapping("/{id}")
    public MemberProfileResponse getMemberById(@PathVariable Integer id) {
        return memberService.getMemberById(id);
    }
}
