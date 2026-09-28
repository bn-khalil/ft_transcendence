package com.ex.mschat.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Builder
@Table(name = "friends")
public class FriendSystem {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    @Column(name = "relationship_key", unique = true, nullable = false, updatable = false)
    private String relationshipKey;
    @Column(name = "follower_id")
    private String followerId;
    @Column(name = "follower_type")
    private String followerType;
    @Column(name = "followed_id")
    private String followedId;
    @Column(name = "followed_type")
    private String followedType;
    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private FriendShipStatus status;
    @Column(name = "blocked_by_id")
    private String blockedById;
    @Column(name = "created_at")
    private Instant createdAt;
}
