package com.library.member.entity;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "member_profiles")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class MemberProfile {
    @Id
    @Column(name = "member_id")
    private Integer memberId;
    
    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "member_id")
    @ToString.Exclude
    private Member member;
    
    private String fullName;
    private LocalDate dateOfBirth;
    private String phone;
    private String avatarUrl;
    private String gender;

    @Column(name = "current_streak")
    private Integer currentStreak;

    @Column(name = "last_activity_date")
    private LocalDate lastActivityDate;
}
