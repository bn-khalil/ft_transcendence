package com.ex.mschat.controller;

import lombok.*;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ChatNotification {
    private String id;
    private String senderId;
    private String reciverId;
    private String content;
    private String fileUrl;
    private String fileType;
}
