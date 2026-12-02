package com.library.loan.entity;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "loans")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Loan {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer loanId;
    
    @NotNull
    private Integer memberId;
    
    private LocalDateTime borrowedAt;
    
    @Enumerated(EnumType.STRING)
    private Status status;
    
    private Integer totalItems;
    private String createdBy;
    
    @NotBlank
    @Column(unique = true)
    private String idempotencyKey;
    
    private String approvedBy;
    private LocalDateTime approvedAt;
    private String rejectionReason;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Column(columnDefinition = "integer default 0")
    private Integer renewCount = 0;
    
    private LocalDateTime lastRenewedAt;

    @OneToMany(mappedBy = "loan", cascade = CascadeType.ALL)
    @ToString.Exclude
    private List<LoanItem> items;

    @PrePersist protected void onCreate() { 
        LocalDateTime now = LocalDateTime.now();
        createdAt = now; updatedAt = now; 
        if (borrowedAt == null) borrowedAt = now;
    }
    @PreUpdate protected void onUpdate() { updatedAt = LocalDateTime.now(); }
}
