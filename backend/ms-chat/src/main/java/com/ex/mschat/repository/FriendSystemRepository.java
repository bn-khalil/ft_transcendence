package com.ex.mschat.repository;

import com.ex.mschat.entity.FriendSystem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface FriendSystemRepository extends JpaRepository<FriendSystem, String> {
    Optional<FriendSystem> findByRelationshipKey(String relationshipKey);

    @Query("SELECT f FROM FriendSystem f WHERE " +
            "((f.followerId = :userId AND f.followedType = 'USER') OR " +
            "(f.followedId = :userId AND f.followerType = 'USER')) " +
            "AND f.status = 'ACCEPTED'")
    List<FriendSystem> findAcceptedConnection(String userId);

    @Query("SELECT f FROM FriendSystem f WHERE " +
            "((f.followerId = :userId AND f.followedType = 'USER') OR " +
            "(f.followedId = :userId AND f.followerType = 'USER')) " +
            "AND f.status = 'BLOCKED'")
    List<FriendSystem> findBlockedRelations(String userId);

    @Modifying
    @Query("DELETE FROM FriendSystem f WHERE f.followerId = :id OR f.followedId = :id")
    void deleteAllByParticipant(String id);
}
