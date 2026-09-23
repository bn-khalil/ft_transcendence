package com.ft_transcendence.company_jobs.Controllers;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public record CompanyResponseDto(
    UUID id,
    String name,
    String description,
    String logoUrl,
    String url,
    String bio,
    String industry,
    Integer employees,
    LocalDate foundedDate,
    List<String> photoUrls,
    Map<String, String> socialLinks,
    boolean isComplete
) {}