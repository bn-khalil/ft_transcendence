package com.ex.mschat.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class FriendActionDto {
    @NotBlank(message = "Source Id required")
    private String sourceId;
    @NotBlank(message = "Target Id required")
    private String targetId;
}