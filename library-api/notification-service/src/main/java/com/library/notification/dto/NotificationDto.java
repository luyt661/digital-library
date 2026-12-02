package com.library.notification.dto;
import lombok.Data;
@Data
public class NotificationDto {
    private Integer notificationId;
     private Integer memberId;
     private String type;
     private String message;
     private com.library.notification.entity.Status status;
     private String deduplicationKey;
     private java.time.LocalDateTime createdAt;
     private java.time.LocalDateTime readAt;
    
}
