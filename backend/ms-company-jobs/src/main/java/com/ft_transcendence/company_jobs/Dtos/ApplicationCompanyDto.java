package com.ft_transcendence.company_jobs.Dtos;

import com.ft_transcendence.company_jobs.enums.ApplicationStatus;
import lombok.Builder;

import java.time.LocalDateTime;
import java.util.UUID;

@Builder
public record ApplicationCompanyDto(
        String companyName,
        String companyPhoto,
        String offerTitle,
        LocalDateTime appliedDate,
        ApplicationStatus status,
        UUID offerId,
        UUID companyId,
        UUID applicationId
        // userid
) {}
