package com.ex.mschat.service;

import com.ex.mschat.entity.FriendShipStatus;
import com.ex.mschat.entity.FriendSystem;
import com.ex.mschat.repository.FriendSystemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class FriendSystemService {
    private final FriendSystemRepository friendSystemRepository;
    private final NotificationService nService;

    private String buildRelationKey(String fId, String fT, String sId, String sT)
    {
        String first = fId + ":" + fT;
        String second = sId + ":" + sT;

        if (first.compareTo(second) < 0)
            return first + "|" + second;
        return second + "|" + first;
    }
    private FriendSystem checkRelationShipUser(String userOne, String userTwo)
    {
        String key = buildRelationKey(userOne, "USER", userTwo, "USER");
        return friendSystemRepository.findByRelationshipKey(key).orElseThrow(()->
            new NoSuchElementException("Relationship dose not exist")
        );
    }
    private FriendSystem checkRelationShipCompany(String userOne, String company)
    {
        String key = buildRelationKey(userOne, "USER", company, "COMPANY");
        return friendSystemRepository.findByRelationshipKey(key).orElseThrow(()->
            new NoSuchElementException("Relationship dose not exist")
        );
    }
    @Transactional
    public void sendFriendRequest(String senderId, String receiverId)
    {
        if (senderId.equals(receiverId))
            throw new IllegalArgumentException("Cannot send a friend request to yourself");
        String key = buildRelationKey(senderId, "USER", receiverId, "USER");
        if (friendSystemRepository.findByRelationshipKey(key).isPresent())
        {
            throw new IllegalStateException("A relationship or pending request already exists between these users");
        }

        FriendSystem friendReq = FriendSystem.builder()
                .relationshipKey(key)
                .followerId(senderId)
                .followerType("USER")
                .followedId(receiverId)
                .followedType("USER")
                .status(FriendShipStatus.PENDING)
                .createdAt(Instant.now())
                .build();
        friendSystemRepository.save(friendReq);
        nService.create(receiverId, senderId, "FOLLOW_REQUEST", "You received a follow request"
            , "/users/" + senderId + "/profile"
        );
    }
    @Transactional
    public void acceptFriendRequest(String senderId, String receiverId) {
        FriendSystem relation = checkRelationShipUser(senderId, receiverId);
        if (FriendShipStatus.PENDING != relation.getStatus())
        {
         throw new IllegalStateException("There's no Pending Application to accept");
        }
        if (!relation.getFollowedId().equals(senderId))
        {
                 throw new SecurityException("Only the receiver can accept the request.");
        }

        relation.setStatus(FriendShipStatus.ACCEPTED);
        friendSystemRepository.save(relation);
        nService.create(
            relation.getFollowerId(),
            senderId,
            "CONNECTION_ACCEPTED",
            "Your connection request was accepted",
            "/users/" + senderId + "/profile"
        );
    }

    @Transactional
    public void unfollowUser(String user1, String user2) {
        FriendSystem relation = checkRelationShipUser(user1, user2);
        boolean accepted = relation.getStatus() == FriendShipStatus.ACCEPTED;
        boolean sentPending = relation.getStatus() == FriendShipStatus.PENDING
                && user1.equals(relation.getFollowerId());

        if (!accepted && !sentPending) {
            throw new IllegalStateException("Cannot remove this relationship");
        }
        friendSystemRepository.delete(relation);
    }

    @Transactional
    public void blockUser(String blockerId, String blockedId) {
        FriendSystem relation = checkRelationShipUser(blockerId, blockedId);
        if (FriendShipStatus.ACCEPTED != relation.getStatus())
        {
            throw new IllegalStateException("The user not accepted yet to block them");
        }
        relation.setStatus(FriendShipStatus.BLOCKED);
        relation.setBlockedById(blockerId);
        friendSystemRepository.save(relation);
    }

    @Transactional
    public void sendFollowCompany(String userId, String companyId) {
        String key = buildRelationKey(userId, "USER", companyId, "COMPANY");
        if (friendSystemRepository.findByRelationshipKey(key).isPresent())
            throw new IllegalStateException("The user already follow the Company");

        FriendSystem follow = FriendSystem.builder()
                .relationshipKey(key)
                .followerId(userId)
                .followerType("USER")
                .followedId(companyId)
                .followedType("COMPANY")
                .status(FriendShipStatus.ACCEPTED)
                .createdAt(Instant.now())
                .build();
        friendSystemRepository.save(follow);
    }

    @Transactional
    public void unfollowCompany(String user1, String company) {
        FriendSystem relation = checkRelationShipCompany(user1, company);
        boolean accepted = relation.getStatus() == FriendShipStatus.ACCEPTED;
        boolean sentPending = relation.getStatus() == FriendShipStatus.PENDING
                && user1.equals(relation.getFollowerId());

        if (!accepted && !sentPending) {
            throw new IllegalStateException("Cannot remove this relationship");
        }
        friendSystemRepository.delete(relation);
    }
    @Transactional
    public void unfollowCompany(String userId, String companyId) {
        String key = buildRelationKey(userId, "USER", companyId, "COMPANY");
        friendSystemRepository.findByRelationshipKey(key)
                .ifPresent(friendSystemRepository::delete);
    }

    public boolean isFollowingCompany(String userId, String companyId) {
        String key = buildRelationKey(userId, "USER", companyId, "COMPANY");
        return friendSystemRepository.findByRelationshipKey(key)
                .map(relation -> relation.getStatus() == FriendShipStatus.ACCEPTED)
                .orElse(false);
    }

    @Transactional
    public void unBlockUser(String senderId, String receiverId)
    {
        FriendSystem relation = checkRelationShipUser(senderId, receiverId);
        if (relation.getStatus() != FriendShipStatus.BLOCKED)
            throw new IllegalStateException("the user is not blocked ");
        if (!senderId.equals(relation.getBlockedById()))
            throw new SecurityException("only the sender can UnBlock a user");
        relation.setStatus(FriendShipStatus.ACCEPTED);
        relation.setBlockedById(null);
        friendSystemRepository.save(relation);
    }
    public boolean checkBlockCase(String userOne, String userTwo){
        String key = buildRelationKey(userOne, "USER", userTwo, "USER");
        return friendSystemRepository.findByRelationshipKey(key).map(relation ->
                relation.getStatus() == FriendShipStatus.BLOCKED).orElse(false);
    }
    public String friendShip(String sourceId, String targetId){
        String key = buildRelationKey(sourceId, "USER", targetId, "USER");

        return friendSystemRepository.findByRelationshipKey(key).map(relation ->{
            switch (relation.getStatus()) {
                case FriendShipStatus.PENDING: 
                    return relation.getFollowerId().equals(sourceId) ? "PENDING" : "PENDING_RECEIVED";
                case FriendShipStatus.ACCEPTED:
                    return "ACCEPTED";
                case FriendShipStatus.BLOCKED:
                    return relation.getBlockedById().equals(sourceId) ? "UNBLOCK" : "UNAVAILABLE";
                default:
                    return "NONE";
            }
        }
        ).orElse("NONE");
    }
    public List<String> getUserConnections(String userId) {
        List<FriendSystem> connections = friendSystemRepository.findAcceptedConnection(userId);
        return connections.stream().map(connection
            -> {
            if (connection.getFollowerId().equals(userId))
                return connection.getFollowedId();
            else
                return connection.getFollowerId();
        }).toList();
    }
}
