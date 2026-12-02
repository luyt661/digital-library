package com.library.member.controller;
import com.library.member.dto.MemberDto;
import com.library.member.dto.RoleUpdateRequest;
import com.library.member.entity.Member;
import com.library.member.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

import com.library.member.service.MemberService;

@RestController
@RequestMapping("/api/admin/members")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminMemberController {

    private final MemberRepository memberRepository;
    private final MemberService memberService;

    @GetMapping("/count")
    public com.library.member.dto.MemberCountDto getMembersCount(
            @RequestParam com.library.member.entity.Role role,
            @RequestParam com.library.member.entity.Status status) {
        return memberService.countMembers(role, status);
    }

    @GetMapping("/stats")
    public com.library.member.dto.MemberDashboardStatsDto getStats() {
        return memberService.getDashboardMemberStats();
    }

    @GetMapping
    public org.springframework.data.domain.Page<MemberDto> getMembers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) com.library.member.entity.Role role,
            @RequestParam(required = false) com.library.member.entity.Status status,
            @org.springframework.data.web.PageableDefault(sort = "memberId", direction = org.springframework.data.domain.Sort.Direction.DESC) org.springframework.data.domain.Pageable pageable) {
        return memberService.getAdminMembers(search, role, status, pageable);
    }

    @PatchMapping("/{id}/role")
    public MemberDto updateRole(@PathVariable Integer id, @RequestBody RoleUpdateRequest request) {
        Member member = memberRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        member.setRole(request.getRole());
        Member saved = memberRepository.save(member);
        
        MemberDto dto = new MemberDto();
        dto.setMemberId(saved.getMemberId());
        dto.setMembershipNumber(saved.getMembershipNumber());
        dto.setEmail(saved.getEmail());
        dto.setRole(saved.getRole());
        dto.setStatus(saved.getStatus());
        if (saved.getProfile() != null) dto.setFullName(saved.getProfile().getFullName());
        return dto;
    }

    @PatchMapping("/{id}/status")
    public MemberDto updateStatus(@PathVariable Integer id, @RequestBody com.library.member.dto.StatusUpdateRequest request) {
        Member member = memberRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        member.setStatus(request.getStatus());
        Member saved = memberRepository.save(member);
        
        MemberDto dto = new MemberDto();
        dto.setMemberId(saved.getMemberId());
        dto.setMembershipNumber(saved.getMembershipNumber());
        dto.setEmail(saved.getEmail());
        dto.setRole(saved.getRole());
        dto.setStatus(saved.getStatus());
        if (saved.getProfile() != null) dto.setFullName(saved.getProfile().getFullName());
        return dto;
    }
}
