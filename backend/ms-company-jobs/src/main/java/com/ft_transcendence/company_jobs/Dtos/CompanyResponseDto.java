package com.ft_transcendence.company_jobs.Dtos;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Builder
public record CompanyResponseDto(
        UUID id,
        UUID ownerId,
        String name,
        String description,
        String logoUrl,
        String bio,
        String url,
        String industry,
        String employees,
        String foundedDate,
        List<String> socialLinks,
        List<String> photoUrls,
        @JsonProperty("isComplete")
        boolean isComplete,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
