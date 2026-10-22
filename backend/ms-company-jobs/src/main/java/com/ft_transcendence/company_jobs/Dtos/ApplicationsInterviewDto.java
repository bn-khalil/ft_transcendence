package com.ft_transcendence.company_jobs.Dtos;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import com.ft_transcendence.company_jobs.enums.ApplicationStatus;

import lombok.Builder;

@Builder 
public record ApplicationsInterviewDto(
        UUID id,

        UUID offerId,

        UUID userId,

        ApplicationStatus reviewProcess,

        String applicationEmail,

        String applicationPhone,

        String fullName,

        UUID companyId,

        String description,

        String resumeStoragePath,

        List<String>applicationUrls,

        Boolean isHired,

        Boolean isInReview,

        Boolean isInShortList,

        Boolean isInInterview,

        Boolean isRejected,

        LocalDateTime createdAt,

        InterviewDto interviewDto,

        String CompanyName,

        String CompanyPhoto
) { }
