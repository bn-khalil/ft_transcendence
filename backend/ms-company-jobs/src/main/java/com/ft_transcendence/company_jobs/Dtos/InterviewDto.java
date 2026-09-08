package com.ft_transcendence.company_jobs.Dtos;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.ft_transcendence.company_jobs.enums.InterviewStatus;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Builder;

import java.time.LocalDateTime;
import java.util.UUID;

@Builder
public record InterviewDto(
        UUID id,

        @NotNull(message = "Application ID is required")
        UUID applicationId,

        @NotNull(message = "Interview date is required")
        @Future(message = "Interview date must be in the future")
        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        LocalDateTime interviewDate,

        @NotBlank(message = "Location is required")
        String location,

        String notes,

        InterviewStatus status
) {}