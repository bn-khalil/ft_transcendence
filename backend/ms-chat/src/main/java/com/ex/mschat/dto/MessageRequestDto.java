package com.ex.mschat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@AllArgsConstructor
@NoArgsConstructor
public class MessageRequestDto {
    @NotBlank(message = "the senderId required")
    private String senderId;
    @NotBlank(message = "the receiverId required")
    private String reciverId;
    @Size(max = 4000, message = "the message content can't be more than 4000 char")
    private String content;
    private String fileUrl;
    private String fileType;
}