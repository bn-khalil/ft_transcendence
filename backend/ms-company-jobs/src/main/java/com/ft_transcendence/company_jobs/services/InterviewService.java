package com.ft_transcendence.company_jobs.services;

import com.ft_transcendence.company_jobs.Dtos.InterviewDto;

import java.util.UUID;

public interface InterviewService {
    InterviewDto createInterview(InterviewDto interviewDto);
    InterviewDto editInterview(UUID interviewId, InterviewDto interviewDto);
}
