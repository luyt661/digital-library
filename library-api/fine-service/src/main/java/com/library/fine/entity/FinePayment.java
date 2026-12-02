package com.library.fine.entity;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "fine_payments")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class FinePayment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer paymentId;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fine_id")
    @ToString.Exclude
    private Fine fine;
    
    @NotNull
    private BigDecimal paymentAmount;
    
    private String paymentMethod;
    private String transactionReference;
    
    @Enumerated(EnumType.STRING)
    private Status status;
    
    private LocalDateTime paymentDate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist protected void onCreate() { 
        LocalDateTime now = LocalDateTime.now();
        createdAt = now; updatedAt = now;
        if (paymentDate == null) paymentDate = now;
    }
    @PreUpdate protected void onUpdate() { updatedAt = LocalDateTime.now(); }
}
