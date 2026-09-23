package com.ft_transcendence.company_jobs.Dtos;

import com.ft_transcendence.company_jobs.Entities.Offer;

import lombok.Builder;

@Builder 
public record OfferSummaryDto(
    UUID id,
    String offerTitle,
    String offerBio,
    JobTypes jobType,
    String offerCityName,
    LocalDateTime offerEndsAt,
    List<Categories> offerCategories,
    Double latitude,
    Double longitude,
    String offerResponsibilities,
    List<String> offerAdditions,
    List<String> offerRequirements,
    String companyName,
    String companyLogoUrl
) {}