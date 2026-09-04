package com.ft_transcendence.company_jobs.Dtos;

import java.time.LocalDateTime;
import java.util.UUID;

import com.ft_transcendence.company_jobs.enums.JobTypes;

import lombok.Builder;


@Builder
public record OfferListDto(
    String offerTitle,
    LocalDateTime datePosted,
    LocalDateTime dueDate,
    JobTypes jobType,
    long applications,
    UUID offerId
) {
}