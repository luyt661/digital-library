package com.library.catalog.entity;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "publishers")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Publisher {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer publisherId;
    
    @NotBlank
    @Column(unique = true)
    private String name;
    
    private String address;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "publisher", cascade = CascadeType.ALL)
    @ToString.Exclude
    private List<Book> books;
    
    @PrePersist protected void onCreate() { createdAt = LocalDateTime.now(); updatedAt = LocalDateTime.now(); }
    @PreUpdate protected void onUpdate() { updatedAt = LocalDateTime.now(); }
}
