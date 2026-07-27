package com.ex.mschat.service;

import com.ex.mschat.entity.FriendShipStatus;
import com.ex.mschat.entity.FriendSystem;
import com.ex.mschat.repository.FriendSystemRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FriendSystemService {
    final private FriendSystemRepository friendSystemRepository;

    @Transactional
    public void sendFriendRequest(String senderId, String receiverId)
    {
        if (senderId.equals(receiverId))
            throw new IllegalArgumentException("Cannot send a friend request to yourself");
        Optional<FriendSystem> existing = friendSystemRepository.findExistingRelationship(senderId, receiverId);
        if (existing.isPresent())
        {
            throw new IllegalStateException("A relationship or pending request already exists between these users");
        }

        FriendSystem friendReq = FriendSystem.builder()
                .followerId(senderId)
                .followerType("USER")
                .followedId(receiverId)
                .followedType("USER")
                .status(FriendShipStatus.PENDING)
                .createdAt(Instant.now())
                .build();
        friendSystemRepository.save(friendReq);
    }
    @Transactional
    public void acceptFriendRequest(String senderId, String receiverId) {
        Optional<FriendSystem> existing = friendSystemRepository.findExistingRelationship(senderId, receiverId);
        if (!FriendShipStatus.PENDING.equals(existing.get().getStatus()))
        {
         throw new IllegalStateException("There's no Pending Application to accept");
        }
        if (!existing.get().getFollowedId().equals(receiverId))
        {
                 throw new SecurityException("Only the receiver can accept the request.");
        }

        existing.get().setStatus(FriendShipStatus.ACCEPTED);
        friendSystemRepository.save(existing.get());
    }

    @Transactional
    public void unfollowUser(String user1, String user2) {
        Optional<FriendSystem> existing = friendSystemRepository.findExistingRelationship(user1, user2);
        if (!FriendShipStatus.ACCEPTED.equals(existing.get().getStatus()))
        {
            throw new IllegalStateException("The user not accepted yet to unfollow them");
        }
        existing.ifPresent(friendSystemRepository::delete);
    }

    @Transactional
    public void blockUser(String blockerId, String blockedId) {
        Optional<FriendSystem> existing = friendSystemRepository.findExistingRelationship(blockerId, blockedId);
        if (!FriendShipStatus.ACCEPTED.equals(existing.get().getStatus()))
        {
            throw new IllegalStateException("The user not accepted yet to block them");
        }
        existing.get().setStatus(FriendShipStatus.BLOCKED);
        friendSystemRepository.save(existing.get());
    }

    @Transactional
    public void sendFollowCompany(String userId, String companyId) {
        Optional<FriendSystem> existing = friendSystemRepository.findExistingRelationship(userId, companyId);
        if (existing.isPresent())
            throw new IllegalStateException("The user already follow the Company");

        FriendSystem follow = FriendSystem.builder()
                .followerId(userId)
                .followerType("USER")
                .followedId(companyId)
                .followedType("COMPANY")
                .status(FriendShipStatus.ACCEPTED)
                .createdAt(Instant.now())
                .build();
        friendSystemRepository.save(follow);
    }

    public List<String> getUserConnections(String userId) {
        List<FriendSystem> connections = friendSystemRepository.findAcceptedConnection(userId);
        return connections.stream().map(connection
            -> {
            if (connection.getFollowerId().equals(userId))
                return connection.getFollowedId();
            else
                return connection.getFollowerId();
        }).collect(Collectors.toList());
    }
}
