package com.library.loan.client;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
@RequiredArgsConstructor
public class NotificationClient {
    private final RestClient notificationRestClient;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CreateNotificationRequest {
        private Integer memberId;
        private String type;
        private String message;
        private String deduplicationKey;
    }

    public void createNotification(CreateNotificationRequest request) {
        try {
            notificationRestClient.post()
                    .uri("/api/internal/notifications")
                    .body(request)
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception e) {
            // Log error but don't fail the transaction if notification fails
            System.err.println("Failed to send notification: " + e.getMessage());
        }
    }
}
