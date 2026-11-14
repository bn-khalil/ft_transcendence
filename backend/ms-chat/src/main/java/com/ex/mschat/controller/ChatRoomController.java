package com.ex.mschat.controller;

import com.ex.mschat.service.ChatRoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class ChatRoomController {

    private final ChatRoomService roomService;

    @GetMapping("/conversations/{userId}")
    public ResponseEntity<List<ChatRoomService.ConversationSummary>> findConversation(@PathVariable String userId){
        return ResponseEntity.ok(roomService.findConversationUserIds(userId));
    }

    @GetMapping("/presence/{userId}")
    public ResponseEntity<Boolean> presnce(@PathVariable String userId){
        return ResponseEntity.ok(roomService.isOnline(userId));
    }
}
