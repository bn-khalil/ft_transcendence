package com.ex.mschat.service;

import com.ex.mschat.entity.Message;
import com.ex.mschat.repository.MessageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.time.Instant;

@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository repository;
    private final ChatRoomService chatRoomService;

    public Message save(Message message){
        var chatId = chatRoomService.getChatRoomId(message.getSenderId(), message.getReciverId(), true)
                .orElseThrow();
        message.setChatId(chatId);
        message.setCreatedAt(Instant.now());
        repository.save(message);
        return message;
    }

    public List<Message> findChatMessages(String senderId, String reciverId)
    {
        var chatId = chatRoomService.getChatRoomId(senderId, reciverId, false);
        return chatId.map(repository::findByChatId).orElse(new ArrayList<>());
    }
}
