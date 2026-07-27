package com.ex.mschat.controller;

import com.ex.mschat.entity.FriendSystem;
import com.ex.mschat.service.FriendSystemService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/friends")
@RequiredArgsConstructor
public class FriendSystemController {

    private final FriendSystemService friendSystemService;

    @PostMapping("/request")
    public ResponseEntity<String> sendFriendRequest(
            @RequestParam String senderId,
            @RequestParam String receiverId
    ){
        friendSystemService.sendFriendRequest(senderId, receiverId);
        return ResponseEntity.ok("sent");
    }
    @PostMapping("/follow_company")
    public ResponseEntity<String> sendFollowCompany(
            @RequestParam String senderId,
            @RequestParam String receiverId
    ){
        friendSystemService.sendFollowCompany(senderId, receiverId);
        return ResponseEntity.ok("sent to company");
    }
    @PutMapping("/accept")
    public ResponseEntity<String> acceptFriendRequest(
            @RequestParam String senderId,
            @RequestParam String receiverId
    ){
        friendSystemService.acceptFriendRequest(senderId, receiverId);
        return ResponseEntity.ok("accepted");
    }

    @DeleteMapping("/unfollow")
    public ResponseEntity<String> unfollowUser(
            @RequestParam String user1,
            @RequestParam String user2
    ){
        friendSystemService.unfollowUser(user1, user2);
        return ResponseEntity.ok("user :"+ user1 + " unfollow user :" + user2);
    }

    @PostMapping("/block")
    public ResponseEntity<String> blockUser(
            @RequestParam String blockerId,
            @RequestParam String blockedId
    ){
        friendSystemService.blockUser(blockerId, blockedId);
        return ResponseEntity.ok("user :"+ blockerId + " block user :" + blockedId);
    }
    @GetMapping("/{userId}/users")
    public ResponseEntity<List<String>> getUserConnections(
            @PathVariable String userId){
        List<String> connections = friendSystemService.getUserConnections(userId);
        return ResponseEntity.ok(connections);
    }
}
