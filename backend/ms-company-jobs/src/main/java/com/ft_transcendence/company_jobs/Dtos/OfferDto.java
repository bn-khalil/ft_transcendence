package com.ft_transcendence.company_jobs.Dtos;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.ft_transcendence.company_jobs.enums.Categories;
import com.ft_transcendence.company_jobs.enums.JobTypes;
import jakarta.validation.constraints.*;
import lombok.Builder;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Builder
public record OfferDto(
        UUID id,

        // in production should be notnull
        @NotNull(message = "Company cannot be empty or blank")
        UUID companyId,

        @NotBlank(message = "Offer title cannot be empty or blank")
        @Size(max = 160, message = "Maximum length for title is 160 characters")
        String offerTitle,

        @NotBlank(message = "Offer description cannot be empty or blank")
        @Size(max = 500, message = "Maximum length for description is 500 characters")
        String offerBio,

        @NotNull(message = "Empty offer job type")
        JobTypes jobType,

        @NotBlank(message = "Offer city cannot be empty or blank")
        String offerCityName,

        @Future(message = "The offer end date must be in the future")
        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        LocalDateTime offerEndsAt,

        @NotEmpty(message = "Offer must belong to at least one category")
        List<Categories> offerCategories,

        @NotNull(message = "Offer latitude coordinate is required")
        @Min(value = -90, message = "Latitude must be between -90 and 90")
        @Max(value = 90, message = "Latitude must be between -90 and 90")
        Double latitude,

        @NotNull(message = "Offer longitude coordinate is required")
        @Min(value = -180, message = "Longitude must be between -180 and 180")
        @Max(value = 180, message = "Longitude must be between -180 and 180")
        Double longitude,
        LocalDateTime offerStartAt,
        List<@Size(max = 500, message = "Responsibility must be at most 500 characters") String> offerResponsibilities,
        List<@Size(max = 500, message = "Nice-to-have must be at most 500 characters") String> offerAdditions,
        List<@Size(max = 500, message = "Requirement must be at most 500 characters") String> offerRequirements

) {
}