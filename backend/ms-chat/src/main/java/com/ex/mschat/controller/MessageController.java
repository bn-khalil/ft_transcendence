package com.ex.mschat.controller;

import com.ex.mschat.dto.MessageRequestDto;
import com.ex.mschat.dto.MessageResponseDto;
import com.ex.mschat.entity.Message;
import com.ex.mschat.service.ChatRoomService;
import com.ex.mschat.service.MessageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import java.time.Instant;
import java.util.List;

@Controller
@RequiredArgsConstructor
public class MessageController {

    private final MessageService messageService;
    private final SimpMessagingTemplate messagingTemplate;

    @MessageMapping("/chat")
    public void processMessage(@Valid @Payload MessageRequestDto messageDto) {
        Message chatMessage = new Message();
        chatMessage.setSenderId(messageDto.getSenderId());
        chatMessage.setReciverId(messageDto.getReciverId());
        chatMessage.setContent(messageDto.getContent());
        chatMessage.setFileUrl(messageDto.getFileUrl());
        chatMessage.setFileType(messageDto.getFileType());

        Message savedMessage = messageService.save(chatMessage);
        ChatNotification notification = new ChatNotification(
                        savedMessage.getId(),
                        savedMessage.getSenderId(),
                        savedMessage.getReciverId(),
                        savedMessage.getContent(),
                        savedMessage.getFileUrl(),
                        savedMessage.getFileType(),
                        savedMessage.getCreatedAt()
                );

        messagingTemplate.convertAndSend(
                "/topic/messages." + savedMessage.getReciverId(),
                notification
        );
        messagingTemplate.convertAndSend(
                "/topic/messages." + savedMessage.getSenderId(),
                notification
        );
    }

    @GetMapping("/messages/{senderId}/{reciverId}")
    public ResponseEntity<List<MessageResponseDto>> findChatMessages(
            @PathVariable String senderId,
            @PathVariable String reciverId,
            @RequestParam(name = "beforeCreatedAt", required = false) Instant beforeCreatedAt,
            @RequestParam(name = "beforeId", required = false) String beforeId,
            @RequestParam(name = "limit", defaultValue = "50") int limit) {

        List<Message> messages = messageService.findChatMessages(senderId, reciverId, beforeCreatedAt, beforeId, limit);

        List<MessageResponseDto> responseDtos = messages.stream().map(msg ->
                MessageResponseDto.builder()
                        .id(msg.getId())
                        .senderId(msg.getSenderId())
                        .reciverId(msg.getReciverId())
                        .content(msg.getContent())
                        .fileUrl(msg.getFileUrl())
                        .fileType(msg.getFileType())
                        .createdAt(msg.getCreatedAt())
                        .build()
        ).toList();

        return ResponseEntity.ok(responseDtos);
    }

}