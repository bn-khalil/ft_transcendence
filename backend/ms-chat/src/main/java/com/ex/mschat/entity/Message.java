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
@Table(name = "messages")
public class Message {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    @Column(name = "sender_id")
    private String senderId;
    @Column(name = "reciver_id")
    private String reciverId;
    @Column(name = "chat_room_id")
    private String chatId;
    @Column(name = "content", length = 4000)
    private String content;
    @Column(name = "created_at")
    private Instant createdAt;
    @Column(name = "file_url")
    private String fileUrl;
    @Column(name = "file_type")
    private String fileType;
    private boolean delivered;
}
