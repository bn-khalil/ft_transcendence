package com.ex.mschat.repository;

import com.ex.mschat.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import org.springframework.data.domain.Pageable;
import java.time.Instant;
import java.util.List;

public interface MessageRepository extends JpaRepository<Message, String> {

    List<Message> findByChatIdOrderByCreatedAtDescIdDesc(String chatId, Pageable pageable);

    @Query("""
                SELECT m FROM Message m 
                WHERE m.chatId = :chatId
                AND (
                      m.createdAt < :beforeCreatedAt
                      OR (
                           m.createdAt = :beforeCreatedAt
                           AND m.id < :beforeId
                           )
                      )
                ORDER BY m.createdAt DESC, m.id DESC
           """)
    List<Message> findOlderMessages(@Param("chatId") String chatId,
                                    @Param("beforeCreatedAt") Instant beforeCreatedAt,
                                    @Param("beforeId") String beforeId,
                                    Pageable pageable);

     @Query("""
               SELECT COUNT(m) > 0
               FROM Message m
               WHERE m.fileUrl = :fileName
                    AND (m.senderId = :callerId OR m.reciverId = :callerId)
          """
     )
     boolean canAccessAttachment(@Param("fileName") String filename,
                                   @Param ("callerId") String callerId);
     
     @Query ("""
               SELECT m from Message m
               WHERE m.reciverId = :recipient
                    AND m.delivered = false 
          """)
     List<Message> findAllPendingMessages(@Param("recipient") String recipient);
          
}
