package com.library.notification.entity;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notification_preferences")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class NotificationPreference {
    @Id
    private Integer memberId;
    
    private Boolean emailEnabled;
    private Boolean inAppEnabled;
    
    private LocalDateTime updatedAt;

    @PrePersist @PreUpdate protected void onUpdate() { updatedAt = LocalDateTime.now(); }
}
