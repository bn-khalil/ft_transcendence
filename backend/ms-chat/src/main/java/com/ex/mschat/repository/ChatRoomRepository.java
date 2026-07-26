package com.ex.mschat.repository;

import com.ex.mschat.entity.ChatRom;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ChatRoomRepository extends JpaRepository<ChatRom, String> {
    Optional<ChatRom> findBySenderIdAndReciverId(String senderId, String reciverId);
}
