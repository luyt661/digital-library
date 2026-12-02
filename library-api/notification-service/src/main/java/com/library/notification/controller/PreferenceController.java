package com.library.notification.controller;

import com.library.notification.dto.NotificationPreferenceDto;
import com.library.notification.service.PreferenceService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/members/{memberId}/preferences")
@RequiredArgsConstructor
public class PreferenceController {
    private final PreferenceService service;

    @GetMapping
    @PreAuthorize("hasAnyRole('MEMBER', 'LIBRARIAN', 'ADMIN')")
    public NotificationPreferenceDto get(@PathVariable Integer memberId) {
        return service.getPreference(memberId);
    }

    @PutMapping
    @PreAuthorize("hasAnyRole('MEMBER', 'LIBRARIAN', 'ADMIN')")
    public NotificationPreferenceDto update(@PathVariable Integer memberId, @RequestBody NotificationPreferenceDto dto) {
        return service.updatePreference(memberId, dto);
    }
}
