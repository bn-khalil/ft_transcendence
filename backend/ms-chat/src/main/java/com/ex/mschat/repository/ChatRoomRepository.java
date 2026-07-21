package com.ex.mschat.repository;

import com.ex.mschat.entity.ChatRom;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChatRoomRepository extends JpaRepository<ChatRom, Long> {
}
