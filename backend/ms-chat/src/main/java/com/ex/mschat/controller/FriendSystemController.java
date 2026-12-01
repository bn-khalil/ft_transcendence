package com.ex.mschat.controller;

import com.ex.mschat.dto.FriendActionDto;
import com.ex.mschat.service.FriendSystemService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/friends")
@RequiredArgsConstructor
public class FriendSystemController {

    private final FriendSystemService friendSystemService;

    @PostMapping("/request")
    public ResponseEntity<String> sendFriendRequest(@Valid @RequestBody FriendActionDto dto) {
        friendSystemService.sendFriendRequest(dto.getSourceId(), dto.getTargetId());
        return ResponseEntity.ok("sent");
    }

    @PostMapping("/follow_company")
    public ResponseEntity<String> sendFollowCompany(@Valid @RequestBody FriendActionDto dto) {
        friendSystemService.sendFollowCompany(dto.getSourceId(), dto.getTargetId());
        return ResponseEntity.ok("sent to company");
    }

    @DeleteMapping("/unfollow_company")
    public ResponseEntity<String> unfollowCompany(@Valid @RequestBody FriendActionDto dto) {
        friendSystemService.unfollowCompany(dto.getSourceId(), dto.getTargetId());
        return ResponseEntity.ok("user :" + dto.getSourceId() + " unfollowed company :" + dto.getTargetId());
    }

    @PutMapping("/accept")
    public ResponseEntity<String> acceptFriendRequest(@Valid @RequestBody FriendActionDto dto) {
        friendSystemService.acceptFriendRequest(dto.getSourceId(), dto.getTargetId());
        return ResponseEntity.ok("accepted");
    }

    @DeleteMapping("/unfollow")
    public ResponseEntity<String> unfollowUser(@Valid @RequestBody FriendActionDto dto) {
        friendSystemService.unfollowUser(dto.getSourceId(), dto.getTargetId());
        return ResponseEntity.ok("user :" + dto.getSourceId() + " unfollowed user :" + dto.getTargetId());
    }

    @PostMapping("/block")
    public ResponseEntity<String> blockUser(@Valid @RequestBody FriendActionDto dto) {
        friendSystemService.blockUser(dto.getSourceId(), dto.getTargetId());
        return ResponseEntity.ok("user :" + dto.getSourceId() + " blocked user :" + dto.getTargetId());
    }

    @PutMapping("/unblock")
    public ResponseEntity<String> unblockUser(@Valid @RequestBody FriendActionDto dto) {
        friendSystemService.unBlockUser(dto.getSourceId(), dto.getTargetId());
        return ResponseEntity.ok("unblocked");
    }

    @DeleteMapping("/{id}/all")
    public ResponseEntity<Void> removeAllConnections(@PathVariable String id) {
        friendSystemService.removeAllConnections(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{userId}/users")
    public ResponseEntity<List<String>> getUserConnections(@PathVariable String userId) {
        List<String> connections = friendSystemService.getUserConnections(userId);
        return ResponseEntity.ok(connections);
    }

    @GetMapping("/{userId}/blocked")
    public ResponseEntity<List<String>> getBlockedUsers(@PathVariable String userId) {
        List<String> blocked = friendSystemService.getBlockedUserIds(userId);
        return ResponseEntity.ok(blocked);
    }

    @GetMapping("/friendship")
    public ResponseEntity<String> friendship(@RequestParam String sourceId, @RequestParam String targetId,
            @RequestParam(defaultValue = "USER") String targetType) {
        String status = friendSystemService.friendShip(sourceId, targetId, targetType);
        return ResponseEntity.ok(status);
    }
}