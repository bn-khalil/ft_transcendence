package com.ft_transcendence.company_jobs.Dtos;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import com.ft_transcendence.company_jobs.Entities.Offer;
import com.ft_transcendence.company_jobs.enums.JobTypes;

import lombok.Builder;

@Builder 
public record OfferSummaryDto(
    UUID id,
    String offerTitle,
    String offerBio,
    JobTypes offerJobType,
    String offerCityName,
    LocalDateTime offerEndsAt,
    String[] offerCategories,
    String companyName,
    String companyLogo,
    Long applicationsCount
) {
    // Constructor matching the string_agg query:
    public OfferSummaryDto(
        UUID id,
        String offerTitle,
        String offerBio,
        JobTypes offerJobType,
        String offerCityName,
        LocalDateTime offerEndsAt,
        String categoriesCsv,
        String companyName,
        String companyLogo,
        Long applicationsCount
    ) {
        this(
            id,
            offerTitle,
            offerBio,
            offerJobType,
            offerCityName,
            offerEndsAt,
            categoriesCsv != null && !categoriesCsv.isBlank() ? categoriesCsv.split(",") : new String[0],
            companyName,
            companyLogo,
            applicationsCount
        );
    }
}