package com.library.loan.entity;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "loan_items")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class LoanItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer loanItemId;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "loan_id")
    @ToString.Exclude
    private Loan loan;
    
    @NotNull
    private Integer bookId;
    
    private Integer copyId;
    
    @Enumerated(EnumType.STRING)
    private BookType bookType;
    
    private LocalDateTime borrowedAt;
    private LocalDateTime dueAt;
    private LocalDateTime returnedAt;
    
    @Enumerated(EnumType.STRING)
    private Status status;
    
    private Integer renewalCount;
    
    @Version
    private Integer version;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist protected void onCreate() { createdAt = LocalDateTime.now(); updatedAt = LocalDateTime.now(); }
    @PreUpdate protected void onUpdate() { updatedAt = LocalDateTime.now(); }
}
