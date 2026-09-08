package com.ex.mschat.controller;

import com.ex.mschat.entity.Message;
import com.ex.mschat.service.ChatRoomService;
import com.ex.mschat.service.MessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@Controller
@RequiredArgsConstructor
public class MessageController {
    private final MessageService messageService;
    private final SimpMessagingTemplate messagingTemplate;

    @MessageMapping("/chat")
    public void processMessage(@Payload Message chatMessage) {
        Message savedMessage = messageService.save(chatMessage);
        messagingTemplate.convertAndSend(
                "/topic/messages." + chatMessage.getReciverId(),
                new ChatNotification(
                        savedMessage.getId(),
                        savedMessage.getSenderId(),
                        savedMessage.getReciverId(),
                        savedMessage.getContent(),
                        savedMessage.getFileUrl(),
                        savedMessage.getFileType()
                )
        );
    }
    @GetMapping("/messages/{senderId}/{reciverId}")
    public ResponseEntity<List<Message>> findChatMessages(@PathVariable String senderId,
                                                          @PathVariable String reciverId)
    {
        return ResponseEntity.ok(messageService.findChatMessages(senderId, reciverId));
    }




}
