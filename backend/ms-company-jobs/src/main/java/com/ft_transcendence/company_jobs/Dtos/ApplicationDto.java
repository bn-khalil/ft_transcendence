package com.ft_transcendence.company_jobs.Dtos;

import com.ft_transcendence.company_jobs.Entities.Offer;
import com.ft_transcendence.company_jobs.enums.ApplicationStatus;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.JoinColumn;
import lombok.Builder;

import java.util.List;
import java.util.UUID;

@Builder
public record ApplicationDto(
        UUID offerId,
        UUID userId,
        ApplicationStatus reviewProcess,
        String applicationEmail,
        String applicationPhone,
        List<String>applicationUrls,
        boolean isHired,
        boolean isInReview,
        boolean isInShortList,
        boolean isInInterview,
        boolean isRejected
) {
}
