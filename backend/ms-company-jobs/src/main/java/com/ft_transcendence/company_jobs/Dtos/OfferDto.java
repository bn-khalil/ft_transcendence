package com.ft_transcendence.company_jobs.Dtos;

import com.ft_transcendence.company_jobs.enums.JobTypes;
import lombok.Builder;

import java.time.LocalDateTime;

@Builder
public record OfferDto(
        String offerTitle,
        String offerBio,
        JobTypes jobType,
        String offerLocation,
        LocalDateTime offerEndsAT
) {
}