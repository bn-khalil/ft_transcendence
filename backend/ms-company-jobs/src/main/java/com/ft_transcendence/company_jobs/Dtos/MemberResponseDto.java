package com.ft_transcendence.company_jobs.Dtos;

import lombok.Builder;

import java.time.LocalDateTime;
import java.util.UUID;

@Builder
public record MemberResponseDto(
        UUID id,
        UUID userId,
        UUID companyId,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
