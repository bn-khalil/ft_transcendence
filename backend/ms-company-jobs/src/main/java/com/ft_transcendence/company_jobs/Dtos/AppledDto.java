package com.ft_transcendence.company_jobs.Dtos;
import java.time.LocalDateTime;

import lombok.Builder;

@Builder 
public record AppledDto(
    Boolean isApplyed,
    LocalDateTime createdAt
) {
}
