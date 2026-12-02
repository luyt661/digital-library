package com.library.notification.sender;

import com.library.notification.entity.Notification;
import com.library.notification.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class InAppNotificationSender implements NotificationSender {

    private final NotificationRepository notificationRepository;

    @Override
    public void send(Notification notification) {
        log.info("Sending in-app notification to member {}", notification.getMemberId());
        // In-app notifications are simply stored in the database to be retrieved via REST API
        notificationRepository.save(notification);
    }
}
