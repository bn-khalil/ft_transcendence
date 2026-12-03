package com.ex.mschat.service;

import com.ex.mschat.entity.Message;
import com.ex.mschat.repository.MessageRepository;

import io.minio.MinioClient;
import io.minio.RemoveObjectArgs;
import io.minio.StatObjectArgs;
import io.minio.StatObjectResponse;
import io.minio.errors.ErrorResponseException;
import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.NoSuchElementException;
import java.security.Principal;
import java.time.Instant;

@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository repository;
    private final ChatRoomService chatRoomService;
    private final FriendSystemService friendSystemService;
    private final MinioClient minioClient;

    @Value("${minio.bucket-name}")
    private String bucketName;

    @Transactional
    public Message save(Message message){
        boolean hasTex = message.getContent() != null && !message.getContent().isBlank();
        boolean hasFile = message.getFileUrl() != null && !message.getFileUrl().isBlank();
        boolean hasFileType = message.getFileType() != null && !message.getFileType().isBlank();
        if (hasFile != hasFileType)
            throw new IllegalArgumentException("the file url and file type both required");
        if (hasFileType && !message.getFileType().equals("DOCUMENT") && !message.getFileType().equals("IMAGE"))
            throw new IllegalArgumentException("the file type not supported");
        if (!hasFile && !hasTex)
            throw new IllegalArgumentException("the message must have a content or file");
        if (friendSystemService.checkBlockCase(message.getSenderId(), message.getReciverId()))
            throw new SecurityException("Messaging is not allowed between these users");
        if(hasFile){
            StatObjectResponse stat;
            try{
                 stat = minioClient.statObject(
                            StatObjectArgs.builder()
                                    .bucket(bucketName)
                                    .object(message.getFileUrl())
                                    .build());
            }catch(Exception e){
                throw new NoSuchElementException("File not found: " + message.getFileUrl());
            }
            if(!message.getSenderId().equals(stat.userMetadata().getFirst("owner-id")))
                throw new SecurityException("You don't own this file");
        }

        String chatId = chatRoomService.getOrCreateChatRoomId(message.getSenderId(), message.getReciverId());
        message.setChatId(chatId);
        message.setCreatedAt(Instant.now());
        return repository.save(message);
    }
    @Transactional(readOnly = true)
    public List<Message> findChatMessages(String senderId, String reciverId, Instant beforeCreatedAt, String beforeId, int limit)
    {
        if (limit < 1 || limit > 100)
            throw new IllegalArgumentException("the limit must be between 1 and 100");
        boolean hasTime = beforeCreatedAt != null;
        boolean hasId = beforeId != null && !beforeId.isBlank();
        if (hasId != hasTime)
            throw  new IllegalArgumentException("Both time and id required");
        Pageable pageable = PageRequest.of(0, limit);
        List<Message> messages = chatRoomService.findChatRoomId(senderId, reciverId).map(id -> {
            if (hasTime) {
                return new ArrayList<>(repository.findOlderMessages(id, beforeCreatedAt, beforeId, pageable));
            }
            return new ArrayList<>(repository.findByChatIdOrderByCreatedAtDescIdDesc(id, pageable));
        }).orElse(new ArrayList<>());
        Collections.reverse(messages);
        return messages;
    }
    @Transactional
    public List<Message> getPendingMessages(String userId){
        return repository.findAllPendingMessages(userId);
    }
    @Transactional
    public Message markDelivered(String messageId, Principal principal){
        Message message = repository.findById(messageId).orElseThrow();
        if (!message.getReciverId().equals(principal.getName()))
            throw new SecurityException("Only the recipient can confirm delivery");
        message.setDelivered(true);
        return message;
    }
    public void checkAttachmentAccess(String fileName, String callerId){
        if (!repository.canAccessAttachment(fileName, callerId)){
            throw new SecurityException("Attachment Access Denied");
        }
    }
    public Message deleteMessage(String userId, String messageId){
        Message msg = repository.findById(messageId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Message not found"));
        if ((userId != null) && (msg.getSenderId() != null) && (msg.getSenderId().equals(userId))){
            try{
                if ((msg.getFileUrl() != null)){
                    minioClient.removeObject(
                        RemoveObjectArgs.builder()
                        .bucket(bucketName)
                        .object(msg.getFileUrl())
                        .build()
                    );
                    try{
                        minioClient.statObject(StatObjectArgs.builder()
                            .bucket(bucketName)
                            .object(msg.getFileUrl())
                            .build()
                        );
                        throw new IllegalStateException("Attachment still exists in MinIO");
                    }catch(ErrorResponseException e){
                        if (!e.errorResponse().code().equals("NoSuchKey"))
                            throw e;
                    }
                }
                repository.delete(msg);
                return msg;
            }catch(Exception e){
                    throw new IllegalStateException(e.getMessage());
            }
        }else
        {
            throw new SecurityException("the user canno't delete a message not bellong to them");
        }
    }
}
