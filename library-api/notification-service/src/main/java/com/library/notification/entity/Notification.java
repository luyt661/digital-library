package com.library.notification.entity;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Notification {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer notificationId;
    
    @NotNull
    private Integer memberId;
    
    @NotNull
    private String type;
    
    @NotNull
    private String message;
    
    @Enumerated(EnumType.STRING)
    private Status status;
    
    @NotNull
    @Column(unique = true)
    private String deduplicationKey;
    
    private LocalDateTime createdAt;
    private LocalDateTime readAt;

    @PrePersist protected void onCreate() { createdAt = LocalDateTime.now(); }
}
