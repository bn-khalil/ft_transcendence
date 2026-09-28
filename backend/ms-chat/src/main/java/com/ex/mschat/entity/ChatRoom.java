package com.ex.mschat.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "chat_room", uniqueConstraints = {
    @UniqueConstraint(
        name = "uk_chat_room_participants",
        columnNames = {"participant_one_id", "participant_two_id"}
    )
})
public class ChatRoom {
    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private String id;

    @Column(name = "participant_one_id", nullable = false)
    private String participantOneId;
    
    @Column(name = "participant_two_id", nullable = false)
    private String participantTwoId;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;
}
