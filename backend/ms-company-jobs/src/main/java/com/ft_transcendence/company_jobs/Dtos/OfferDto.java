package com.ft_transcendence.company_jobs.Dtos;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.ft_transcendence.company_jobs.enums.Categories;
import com.ft_transcendence.company_jobs.enums.JobTypes;
import lombok.Builder;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Builder
public record OfferDto(
        UUID id,
        String offerTitle,
        String offerBio,
        JobTypes jobType,
        String offerCityName,
        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        LocalDateTime offerEndsAt,
        List<String> offerRequirements,
        List<Categories> offerCategories,
        String offerResponsibilities,
        List<String> offerAdditions,
        Double latitude,
        Double longitude
) {
}