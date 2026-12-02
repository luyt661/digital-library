package com.library.catalog.entity;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "book_copies")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class BookCopy {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer copyId;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_id")
    @ToString.Exclude
    private Book book;
    
    @NotBlank
    @Column(unique = true)
    private String barcode;
    
    private String shelfCode;
    
    @Enumerated(EnumType.STRING)
    private Status status;
    
    private String conditionStatus;
    
    @Version
    private Integer version;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist protected void onCreate() { createdAt = LocalDateTime.now(); updatedAt = LocalDateTime.now(); }
    @PreUpdate protected void onUpdate() { updatedAt = LocalDateTime.now(); }
}
