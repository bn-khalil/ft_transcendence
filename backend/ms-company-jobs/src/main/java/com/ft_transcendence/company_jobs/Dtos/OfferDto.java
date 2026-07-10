package com.ft_transcendence.company_jobs.Dtos;

import com.ft_transcendence.company_jobs.enums.JobTypes;
import lombok.Builder;

import java.time.LocalDateTime;
import java.util.UUID;

@Builder
public record OfferDto(
        UUID id,
        String offerTitle,
        String offerBio,
        JobTypes jobType,
        String offerLocation,
        LocalDateTime offerEndsAT
) {
}