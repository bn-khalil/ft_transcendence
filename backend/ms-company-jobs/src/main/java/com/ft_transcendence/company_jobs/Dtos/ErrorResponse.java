package com.ft_transcendence.company_jobs.Dtos;

import lombok.Builder;
import org.springframework.http.HttpStatus;

import java.time.LocalDateTime;

@Builder
public record ErrorResponse(
        int statusCode,
        String message,
        String path,
        String errorCode,
        LocalDateTime timestamp
) {}