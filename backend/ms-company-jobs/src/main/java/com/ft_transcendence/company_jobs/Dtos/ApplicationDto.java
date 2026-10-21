package com.ft_transcendence.company_jobs.Dtos;

import com.ft_transcendence.company_jobs.enums.ApplicationStatus;
import jakarta.validation.constraints.*;
import lombok.Builder;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Builder
public record ApplicationDto(
        UUID id,

        @NotNull(message = "Offer id cannot be empty or blank")
        UUID offerId,

        @NotNull(message = "User id cannot be empty or blank")
        UUID userId,

        @NotNull(message = "Application should have status")
        ApplicationStatus reviewProcess,

        @NotBlank(message = "email cannot be empty or blank")
        @Email(message = "Check your email, is not correct")
        String applicationEmail,

        @NotBlank(message = "phone cannot be empty or blank")
        @Pattern(
                regexp = "^\\+?[1-9]\\d{1,14}$",
                message = "Phone number must be a valid international format (e.g. +212612345678)"
        )
        String applicationPhone,

        @NotBlank(message = "user full name can not be empty")
        String fullName,

        @NotNull(message = "company is can not be null")
        UUID companyId,

        String description,
        String resumeStoragePath,
        List<String>applicationUrls,
        Boolean isHired,
        Boolean isInReview,
        Boolean isInShortList,
        Boolean isInInterview,
        Boolean isRejected,
        LocalDateTime createdAt
) {
}
