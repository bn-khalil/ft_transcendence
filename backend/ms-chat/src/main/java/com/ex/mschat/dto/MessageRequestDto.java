package com.ex.mschat.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class MessageRequestDto {
    private String senderId;
    private String reciverId;
    private String content;
    private String fileUrl;
    private String fileType;
    private Instant createdAt;
}