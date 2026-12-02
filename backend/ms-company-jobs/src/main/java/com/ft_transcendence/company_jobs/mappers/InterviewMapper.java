package com.ft_transcendence.company_jobs.mappers;

import com.ft_transcendence.company_jobs.Dtos.InterviewDto;
import com.ft_transcendence.company_jobs.Entities.Application;
import com.ft_transcendence.company_jobs.Entities.Interview;
import com.ft_transcendence.company_jobs.enums.InterviewStatus;

public class InterviewMapper {
    public static InterviewDto toDto(Interview interview) {
        if (interview == null)
            return null;

        return InterviewDto.builder()
                .id(interview.getId())
                .applicationId(interview.getApplication() != null ? interview.getApplication().getId() : null)
                .interviewDate(interview.getInterviewDate())
                .location(interview.getLocation())
                .notes(interview.getNotes())
                .status(interview.getStatus())
                .build();
    }

    public static Interview toEntity(InterviewDto dto, Application application) {
        if (dto == null)
            return null;

        return Interview.builder()
                .application(application)
                .interviewDate(dto.interviewDate())
                .location(dto.location())
                .notes(dto.notes())
                .status(dto.status() != null ? dto.status() : InterviewStatus.SCHEDULED)
                .build();
    }
}

