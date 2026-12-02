package com.library.catalog.entity;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "digital_book_detail")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class DigitalBookDetail {
    @Id
    @Column(name = "book_id")
    private Integer bookId;
    
    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "book_id")
    @ToString.Exclude
    private Book book;
    
    private String fileUrl;
    private String fileFormat;
    private Integer maxConcurrentLoans;
    private Integer accessDurationDays;
    private Boolean downloadAllowed;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist protected void onCreate() { createdAt = LocalDateTime.now(); updatedAt = LocalDateTime.now(); }
    @PreUpdate protected void onUpdate() { updatedAt = LocalDateTime.now(); }
}
