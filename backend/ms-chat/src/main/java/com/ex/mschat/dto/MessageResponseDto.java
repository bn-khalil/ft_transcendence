package com.ex.mschat.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;


@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class MessageResponseDto {
    private String id;
    private String senderId;
    private String reciverId;
    private String content;
    private String fileUrl;
    private String fileType;
    private Instant createdAt;
    private boolean delivered;
}