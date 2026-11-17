package com.ft_transcendence.company_jobs.Dtos;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.ft_transcendence.company_jobs.enums.InterviewStatus;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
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
        @Size(max = 255, message = "Location is too long (255 characters max)")
        String location,

        @Size(max = 500, message = "Notes are too long (500 characters max)")
        String notes,

        InterviewStatus status
) {}