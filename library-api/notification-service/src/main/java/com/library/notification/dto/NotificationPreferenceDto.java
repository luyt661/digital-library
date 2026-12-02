package com.library.notification.dto;
import lombok.Data;
@Data
public class NotificationPreferenceDto {
    private Integer memberId;
     private Boolean emailEnabled;
     private Boolean inAppEnabled;
    
}
