package com.ex.mschat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record MessageCreateRequest(

        @NotNull(message = "chatRoomId is required")
        Long chatRoomId,

        @NotNull(message = "senderId is required")
        Long senderId,

        @NotBlank(message = "content cannot be empty")
        String content

) {}