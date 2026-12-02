package com.library.notification.controller;

import com.library.notification.dto.CreateNotificationRequest;
import com.library.notification.dto.NotificationDto;
import com.library.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/internal/notifications")
@RequiredArgsConstructor
public class InternalNotificationController {

    private final NotificationService service;

    @PostMapping
    public NotificationDto create(@RequestBody CreateNotificationRequest request) {
        return service.createNotification(request);
    }
}

