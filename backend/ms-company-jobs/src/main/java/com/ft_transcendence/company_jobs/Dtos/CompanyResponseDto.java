package com.ft_transcendence.company_jobs.Dtos;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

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
        boolean isComplete,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
