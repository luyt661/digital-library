package com.library.notification.controller;

import com.library.notification.dto.CreateNotificationRequest;
import com.library.notification.dto.NotificationDto;
import com.library.notification.entity.Status;
import com.library.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {
    private final NotificationService service;
    @PostMapping
    @PreAuthorize("hasAnyRole('MEMBER', 'LIBRARIAN', 'ADMIN')")
    public NotificationDto create(@RequestBody CreateNotificationRequest request) {
        return service.createNotification(request);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('MEMBER', 'LIBRARIAN', 'ADMIN')")
    public List<NotificationDto> getNotifications(@RequestParam Integer memberId, @RequestParam(required = false) Status status) {
        return service.getNotifications(memberId, status);
    }

    @PatchMapping("/{id}/read")
    @PreAuthorize("hasAnyRole('MEMBER', 'LIBRARIAN', 'ADMIN')")
    public NotificationDto markAsRead(@PathVariable Integer id) {
        return service.markAsRead(id);
    }
}
