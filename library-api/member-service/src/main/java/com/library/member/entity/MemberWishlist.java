package com.library.member.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "member_wishlist",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_member_wishlist_member_book",
                columnNames = {"member_id", "book_id"}
        )
)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MemberWishlist {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer wishlistId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id", nullable = false)
    @ToString.Exclude
    private Member member;

    @Column(nullable = false)
    private Integer bookId;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
