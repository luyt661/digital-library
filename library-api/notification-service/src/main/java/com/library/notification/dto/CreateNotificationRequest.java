package com.library.notification.dto;
import lombok.Data;
@Data
public class CreateNotificationRequest {
    private Integer memberId;
     private String type;
     private String message;
     private String deduplicationKey;
    
}
