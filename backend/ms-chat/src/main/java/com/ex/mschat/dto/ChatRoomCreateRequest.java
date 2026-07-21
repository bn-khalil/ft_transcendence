package com.ex.mschat.dto;

import jakarta.validation.constraints.NotNull;

public record ChatRoomCreateRequest(

        @NotNull(message = "userOneId is required")
        Long userOneId,

        @NotNull(message = "userTwoId is required")
        Long userTwoId

) {}