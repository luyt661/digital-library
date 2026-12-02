package com.library.notification.service;

import com.google.firebase.FirebaseApp;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.messaging.Message;
import com.google.firebase.messaging.Notification;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class FcmService {

    public void sendPushNotificationToTopic(String topic, String title, String body) {
        try {
            if (FirebaseApp.getApps().isEmpty()) {
                log.debug("Firebase is not configured. Skipping push notification to topic: {}", topic);
                return;
            }

            Message message = Message.builder()
                    .setTopic(topic)
                    .setNotification(Notification.builder()
                            .setTitle(title)
                            .setBody(body)
                            .build())
                    .build();

            String response = FirebaseMessaging.getInstance().send(message);
            log.info("Successfully sent message to topic {}: {}", topic, response);
        } catch (Exception e) {
            log.error("Error sending FCM message to topic {}: {}", topic, e.getMessage());
        }
    }
}
