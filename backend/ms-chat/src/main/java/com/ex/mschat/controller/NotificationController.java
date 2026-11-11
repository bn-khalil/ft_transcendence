package com.ex.mschat.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ex.mschat.entity.Notification;
import com.ex.mschat.service.NotificationService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;

@RestController 
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {
    
    private final NotificationService nService;

    public record CreatRequest(@NotBlank @Size(max = 255) String recipientId,
                            @NotBlank @Size(max = 255) String actorId,
                            @NotBlank @Size(max = 255) String type,
                            @NotBlank @Size(max = 1000) String message,
                            @NotBlank @Size(max = 1000) @Pattern(regexp = "/(?!/).*") String link) {}

    @PostMapping
    public Notification create(@Valid @RequestBody CreatRequest request){
        return nService.create(request.recipientId(),request.actorId(), request.type(), request.message(), request.link());
    }

    @GetMapping
    public Map<String, Object> list(@RequestHeader("X-Notification-User-Id") String userId){
        return nService.list(userId);
    }

    @PatchMapping("/{id}/read")
    public Notification markRead(@RequestHeader("X-Notification-User-Id") String userId,
                                @PathVariable String id){
        return nService.markRead(userId, id);
    }
}
