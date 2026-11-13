package com.ex.mschat.controller;

import com.ex.mschat.dto.FriendActionDto;
import com.ex.mschat.entity.FriendSystem;
import com.ex.mschat.service.FriendSystemService;
import jakarta.validation.Valid;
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
    public ResponseEntity<String> sendFriendRequest(@Valid @RequestBody FriendActionDto dto){
        friendSystemService.sendFriendRequest(dto.getSourceId(), dto.getTargetId());
        return ResponseEntity.ok("sent");
    }

    @PostMapping("/follow_company")
    public ResponseEntity<String> sendFollowCompany(@Valid @RequestBody FriendActionDto dto){
        friendSystemService.sendFollowCompany(dto.getSourceId(), dto.getTargetId());
        return ResponseEntity.ok("sent to company");
    }

    @DeleteMapping("/follow_company")
    public ResponseEntity<Void> unfollowCompany(@Valid @RequestBody FriendActionDto dto) {
        friendSystemService.unfollowCompany(dto.getSourceId(), dto.getTargetId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/follow_company")
    public ResponseEntity<Boolean> isFollowingCompany(
            @RequestParam String sourceId, @RequestParam String targetId) {
        return ResponseEntity.ok(friendSystemService.isFollowingCompany(sourceId, targetId));
    }

    @PutMapping("/accept")
    public ResponseEntity<String> acceptFriendRequest(@Valid @RequestBody FriendActionDto dto){
        friendSystemService.acceptFriendRequest(dto.getSourceId(), dto.getTargetId());
        return ResponseEntity.ok("accepted");
    }

    @DeleteMapping("/unfollow")
    public ResponseEntity<String> unfollowUser(@Valid @RequestBody FriendActionDto dto){
        friendSystemService.unfollowUser(dto.getSourceId(), dto.getTargetId());
        return ResponseEntity.ok("user :" + dto.getSourceId() + " unfollowed user :" + dto.getTargetId());
    }

    @PostMapping("/block")
    public ResponseEntity<String> blockUser(@Valid @RequestBody FriendActionDto dto){
        friendSystemService.blockUser(dto.getSourceId(), dto.getTargetId());
        return ResponseEntity.ok("user :" + dto.getSourceId() + " blocked user :" + dto.getTargetId());
    }
    @PutMapping("/unblock")
    public ResponseEntity<String> unblockUser(@Valid @RequestBody FriendActionDto dto){
        friendSystemService.unBlockUser(dto.getSourceId(), dto.getTargetId());
        return ResponseEntity.ok("unblocked");
    }

    @GetMapping("/{userId}/users")
    public ResponseEntity<List<String>> getUserConnections(@PathVariable String userId){
        List<String> connections = friendSystemService.getUserConnections(userId);
        return ResponseEntity.ok(connections);
    }
    @GetMapping("/friendship")
    public ResponseEntity<String> friendship(@RequestParam String sourceId, @RequestParam String targetId){
        String status = friendSystemService.friendShip(sourceId, targetId);
        return ResponseEntity.ok(status);
    }
}