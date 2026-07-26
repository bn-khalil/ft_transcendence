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
@Table(name = "chat_room")
public class ChatRom {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    @Column(name = "sender_id")
    private String senderId;
    @Column(name = "reciver_id")
    private String reciverId;
    @Column(name = "chat_id")
    private String chatId;
    @Column(name = "created_at")
    private Instant createdAt;
}
