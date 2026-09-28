package com.ex.mschat.repository;

import com.ex.mschat.entity.ChatRoom;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.query.Param;
import java.time.Instant;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ChatRoomRepository extends JpaRepository<ChatRoom, String> {
    Optional<ChatRoom> findByParticipantOneIdAndParticipantTwoId(String participantOneId, String participantTwoId);

    @Modifying
    @Query(value = """
                    INSERT INTO chat_room (id, participant_one_id, participant_two_id, created_at)
                    VALUES (:id, :participantOneId, :participantTwoId, :createdAt)
                    ON CONFLICT (participant_one_id, participant_two_id) DO NOTHING
                    """,
                    nativeQuery = true)
    int insertIfNotExists(@Param("id") String id,
                          @Param("participantOneId") String participantOneId,
                          @Param("participantTwoId") String participantTwoId,
                          @Param("createdAt") Instant createdAt);

    List<ChatRoom> findByParticipantOneIdOrParticipantTwoId(String participantOneId, String participantTowId);
}
