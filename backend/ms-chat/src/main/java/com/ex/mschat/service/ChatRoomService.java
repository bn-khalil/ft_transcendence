package com.ex.mschat.service;

import com.ex.mschat.entity.ChatRom;
import com.ex.mschat.repository.ChatRoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ChatRoomService {

    private final ChatRoomRepository repository;

    public Optional<String> getChatRoomId(String senderId, String reciverId, boolean createNewRoomIfNotExist)
    {
        return repository.findBySenderIdAndReciverId(senderId, reciverId)
                .map(ChatRom::getChatId)
                .or(() -> {
                    if (createNewRoomIfNotExist) {
                        String chatId = createChat(senderId, reciverId);
                        return Optional.of(chatId);
                    }
                    return Optional.empty();
                });
    }

    private String createChat(String senderId, String reciverId) {
        var chatId = String.format("%s_%s", senderId, reciverId);
        ChatRom senderReciver = new ChatRom();
        senderReciver.setSenderId(senderId);
        senderReciver.setReciverId(reciverId);
        senderReciver.setChatId(chatId);
        senderReciver.setCreatedAt(Instant.now());

        ChatRom receiverSender = new ChatRom();
        receiverSender.setSenderId(reciverId);
        receiverSender.setReciverId(senderId);
        receiverSender.setChatId(chatId);
        senderReciver.setCreatedAt(Instant.now());

        repository.save(senderReciver);
        repository.save(receiverSender);
        return chatId;
    }
}
