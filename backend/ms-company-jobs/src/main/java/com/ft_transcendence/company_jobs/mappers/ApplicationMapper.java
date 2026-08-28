package com.ft_transcendence.company_jobs.mappers;

import com.ft_transcendence.company_jobs.Dtos.ApplicationDto;
import com.ft_transcendence.company_jobs.Entities.Application;

public class ApplicationMapper {
    public static ApplicationDto toDto(Application entity) {
        if (entity == null)
            return null;

        return ApplicationDto.builder()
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
                .resumeStoragePath(entity.getResumeStoragePath())
                .build();
    }


    public static Application toEntityWithoutReadyEntities(ApplicationDto dto) {
        if (dto == null)
            return null;

        return Application.builder()
                .userId(dto.userId())
                .reviewProcess(dto.reviewProcess())
                .applicationEmail(dto.applicationEmail())
                .applicationPhone(dto.applicationPhone())
                .applicationUrls(dto.applicationUrls())
                .isHired(dto.isHired())
                .fullName(dto.fullName())
                .description(dto.description())
                .isInReview(dto.isInReview())
                .isInShortList(dto.isInShortList())
                .isInInterview(dto.isInInterview())
                .isRejected(dto.isRejected())
                .resumeStoragePath(dto.resumeStoragePath())
                .build();
    }
}
