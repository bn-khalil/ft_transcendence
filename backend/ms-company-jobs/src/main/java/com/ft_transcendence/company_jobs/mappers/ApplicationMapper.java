package com.ft_transcendence.company_jobs.mappers;

import com.ft_transcendence.company_jobs.Dtos.ApplicationDto;
import com.ft_transcendence.company_jobs.Dtos.ApplicationsInterviewDto;
import com.ft_transcendence.company_jobs.Entities.Application;
import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.enums.ApplicationStatus;

public class ApplicationMapper {
    public static ApplicationDto toDto(Application entity) {
        if (entity == null)
            return null;

        return ApplicationDto.builder()
                .id(entity.getId())
                .companyId(entity.getCompany().getId())
                .offerId(entity.getOffer().getId())
                .userId(entity.getUserId())
                .reviewProcess(entity.getReviewProcess())
                .applicationEmail(entity.getApplicationEmail())
                .applicationPhone(entity.getApplicationPhone())
                .applicationUrls(entity.getApplicationUrls())
                .isHired(entity.isHired())
                .fullName(entity.getFullName())
                .description(entity.getDescription())
                .isInReview(entity.isInReview())
                .isInShortList(entity.isInShortList())
                .isInInterview(entity.isInInterview())
                .isRejected(entity.isRejected())
                .createdAt(entity.getCreatedAt())
                .resumeStoragePath(entity.getResumeStoragePath())
                .build();
    }


    public static Application toEntityWithoutReadyEntities(ApplicationDto dto, Company company) {
        if (dto == null)
            return null;

        return Application.builder()
                .userId(dto.userId())
                .company(company)
                .reviewProcess(ApplicationStatus.INIT_REVIEW)
                .applicationEmail(dto.applicationEmail())
                .applicationPhone(dto.applicationPhone())
                .applicationUrls(dto.applicationUrls())
                .fullName(dto.fullName())
                .description(dto.description())
                .resumeStoragePath(dto.resumeStoragePath())
                .isHired(false)
                .isInReview(false)
                .isInShortList(false)
                .isInInterview(false)
                .isRejected(false)
                .build();
    }


    public static ApplicationsInterviewDto toApplicationsInterviewDto(Application entity) {
        if (entity == null)
            return null;

        return ApplicationsInterviewDto.builder()
                .id(entity.getId())
                .offerId(entity.getOffer().getId())
                .userId(entity.getUserId())
                .reviewProcess(entity.getReviewProcess())
                .applicationEmail(entity.getApplicationEmail())
                .applicationPhone(entity.getApplicationPhone())
                .fullName(entity.getFullName())
                .companyId(entity.getCompany().getId())
                .description(entity.getDescription())
                .resumeStoragePath(entity.getResumeStoragePath())
                .applicationUrls(entity.getApplicationUrls())
                .isHired(entity.isHired())
                .isInReview(entity.isInReview())
                .isInShortList(entity.isInShortList())
                .isInInterview(entity.isInInterview())
                .isRejected(entity.isRejected())
                .createdAt(entity.getCreatedAt())
                .interviewDto(InterviewMapper.toDto(entity.getInterview()))
                .CompanyName(entity.getCompany().getName())
                .CompanyPhoto(entity.getCompany().getLogoUrl())
                .build();
    }
}


