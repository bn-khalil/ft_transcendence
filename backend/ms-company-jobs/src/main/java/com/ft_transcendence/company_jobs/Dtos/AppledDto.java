package com.ft_transcendence.company_jobs.Dtos;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

import lombok.Builder;

@Builder 
public record AppledDto(
    Boolean isApplyed,
    LocalDateTime createdAt
) {
}
