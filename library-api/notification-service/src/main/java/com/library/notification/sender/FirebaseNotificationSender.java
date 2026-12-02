package com.library.notification.sender;

import com.library.notification.entity.Notification;
import com.library.notification.service.FcmService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class FirebaseNotificationSender implements NotificationSender {

    private final FcmService fcmService;

    @Override
    public void send(Notification notification) {
        String topic = "member_" + notification.getMemberId();
        
        String title = "Library Notification";
        if (notification.getType() != null) {
            switch (notification.getType().toUpperCase()) {
                case "OVERDUE":
                    title = "Overdue Book Alert";
                    break;
                case "DUE_SOON":
                    title = "Book Due Soon";
                    break;
                case "READY_FOR_PICKUP":
                    title = "Book Ready For Pickup";
                    break;
                case "FINE_CREATED":
                    title = "New Fine Added";
                    break;
            }
        }

        fcmService.sendPushNotificationToTopic(topic, title, notification.getMessage());
    }
}
