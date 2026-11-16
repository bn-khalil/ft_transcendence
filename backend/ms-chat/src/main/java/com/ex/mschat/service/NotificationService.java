package com.ex.mschat.service;

import java.time.Instant;
import java.util.Map;
import java.util.NoSuchElementException;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import com.ex.mschat.entity.Notification;
import com.ex.mschat.repository.NotificationRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {
    private final NotificationRepository repository;
    private final SimpMessagingTemplate messaging;

    @Transactional
    public Notification create(String recipientId, String actorId, String type, String message, String link){
        Notification notification = repository.save(
            Notification.builder()
                        .recipientId(recipientId)
                        .actorId(actorId)
                        .type(type)
                        .message(message)
                        .link(link)
                        .createdAt(Instant.now())
                        .build()   
        );
        TransactionSynchronizationManager.registerSynchronization(
            new TransactionSynchronization() {
                @Override
                public void afterCommit(){
                    try{
                        messaging.convertAndSendToUser(recipientId, "/queue/notifications", notification);
                    }catch (RuntimeException err){
                        log.warn("Live notification delivery failed", err);
                    }
                }
            }
        );
        return notification;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> list(String recipientId){
        return Map.of(
            "items",
            repository.findTop20ByRecipientIdOrderByCreatedAtDesc(recipientId),
            "unreadCount",
            repository.countByRecipientIdAndReadAtIsNull(recipientId)
        );
    }

    @Transactional
    public Notification markRead(String recipientId, String id){
        Notification notification = repository
            .findByIdAndRecipientId(id, recipientId).orElseThrow(()->
                new NoSuchElementException("Notification not foud"));
            
        if (notification.getReadAt() == null){
            notification.setReadAt(Instant.now());
            repository.save(notification);
        }
        return notification;
    }
}
