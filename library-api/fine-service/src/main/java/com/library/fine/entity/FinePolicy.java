package com.library.fine.entity;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "fine_policies")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class FinePolicy {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer policyId;
    
    @NotNull
    private String name;
    
    @NotNull
    private BigDecimal dailyRate;
    
    private Integer graceDays;
    private BigDecimal maximumFine;
    private Boolean isActive;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist protected void onCreate() { createdAt = LocalDateTime.now(); updatedAt = LocalDateTime.now(); }
    @PreUpdate protected void onUpdate() { updatedAt = LocalDateTime.now(); }
}
