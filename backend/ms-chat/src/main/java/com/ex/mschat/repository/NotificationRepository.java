package com.ex.mschat.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ex.mschat.entity.Notification;

public interface NotificationRepository extends JpaRepository<Notification, String> {
    List<Notification> findTop20ByRecipientIdOrderByCreatedAtDesc(String recipientId);
    long countByRecipientIdAndReadAtIsNull(String recipientId);
    Optional<Notification> findByIdAndRecipientId(
        String id, String recipientId
    );
}
