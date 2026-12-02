package com.ft_transcendence.company_jobs.services;

import com.ft_transcendence.company_jobs.Dtos.InterviewDto;

import java.util.UUID;

public interface InterviewService {
    InterviewDto createInterview(InterviewDto interviewDto, UUID callerCompanyId);
    InterviewDto getInterviewWithApplication(UUID applicationId, UUID callerUserId, UUID callerCompanyId);
    InterviewDto editInterview(UUID interviewId, InterviewDto interviewDto, UUID callerCompanyId);
    void deleteInterview(UUID interviewId, UUID callerCompanyId);
}
