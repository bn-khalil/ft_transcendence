package com.ex.mschat.service;

import com.ex.mschat.entity.ChatRoom;
import com.ex.mschat.repository.ChatRoomRepository;

import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;

import org.springframework.messaging.simp.user.SimpUser;
import org.springframework.messaging.simp.user.SimpUserRegistry;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ChatRoomService {

    private final ChatRoomRepository repository;
    private final SimpUserRegistry userRegistry;

    @Transactional (readOnly = true)
    public Optional<String> findChatRoomId(String userA, String userB){
        ParticipantPair pair = normalizeParticipants(userA, userB);
        return repository.findByParticipantOneIdAndParticipantTwoId(pair.first(), pair.second()).map(ChatRoom::getId);
    }

    @Transactional
    public String getOrCreateChatRoomId(String userA, String userB){
        ParticipantPair pair = normalizeParticipants(userA, userB);

        repository.insertIfNotExists(UUID.randomUUID().toString(), pair.first(), pair.second(), Instant.now());
        return  repository.findByParticipantOneIdAndParticipantTwoId(pair.first(), pair.second())
                    .map(ChatRoom::getId)
                    .orElseThrow(()-> new IllegalStateException("Chat room could not be created"));
    }
    public List<ConversationSummary> findConversationUserIds(String userId)
    {
        if (userId == null || userId.isBlank())
            throw new IllegalArgumentException("the user id required");
        List<ConversationSummary> conversations = repository.findByParticipantOneIdOrParticipantTwoId(userId, userId).stream().map(room ->{
            String otherUserId = room.getParticipantOneId().equals(userId)
                ? room.getParticipantTwoId()
                : room.getParticipantOneId();
            SimpUser user = userRegistry.getUser(otherUserId);
            boolean online = user != null && user.hasSessions();
            return new ConversationSummary(otherUserId, online);
        }).toList();
        return conversations;
    }
    private ParticipantPair normalizeParticipants(String userA, String userB){
        if (userA == null || userA.isBlank() || userB == null || userB.isBlank()){
            throw new IllegalArgumentException("User IDs cannot be null or blank");
        }

        if (userA.equals(userB))
        {
            throw new IllegalArgumentException("User IDs cannot be the same");
        }
        if (userA.compareTo(userB) < 0){
            return new ParticipantPair(userA, userB);
        }
        return new ParticipantPair(userB, userA);
    }
    public boolean isOnline(String userId){
        SimpUser user = userRegistry.getUser(userId);
        return (user != null && user.hasSessions());
    }
    private record ParticipantPair(String first, String second) {}
    public record ConversationSummary(String userId, boolean online){}
}