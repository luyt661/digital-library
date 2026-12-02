package com.library.fine.entity;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "fines")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Fine {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer fineId;
    
    @NotNull
    private Integer memberId;
    
    @NotNull
    private Integer loanItemId;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "policy_id")
    @ToString.Exclude
    private FinePolicy policy;
    
    @NotNull
    private BigDecimal dailyRateSnapshot;
    
    @NotNull
    private BigDecimal fineAmount;
    
    @Enumerated(EnumType.STRING)
    private Status status;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "fine", cascade = CascadeType.ALL)
    @ToString.Exclude
    private List<FinePayment> payments;

    @PrePersist protected void onCreate() { createdAt = LocalDateTime.now(); updatedAt = LocalDateTime.now(); }
    @PreUpdate protected void onUpdate() { updatedAt = LocalDateTime.now(); }
}
