package com.library.member.entity;
import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "members")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Member {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer memberId;
    
    @NotBlank
    @Column(unique = true)
    private String membershipNumber;
    
    @NotBlank @Email
    @Column(unique = true)
    private String email;
    
    private String password;
    
    @Enumerated(EnumType.STRING)
    private Role role;
    
    @Enumerated(EnumType.STRING)
    private Status status;
    
    private Integer maxActiveLoans;
    
    @Column(unique = true)
    private String googleSub; // Identifier mapped from Google
    
    private LocalDateTime joinedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    @OneToOne(mappedBy = "member", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @ToString.Exclude
    private MemberProfile profile;

    @PrePersist protected void onCreate() { 
        LocalDateTime now = LocalDateTime.now();
        createdAt = now; updatedAt = now; 
        if (joinedAt == null) joinedAt = now;
    }
    @PreUpdate protected void onUpdate() { updatedAt = LocalDateTime.now(); }
}
