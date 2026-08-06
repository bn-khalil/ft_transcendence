package com.ft_transcendence.company_jobs.services.Impl;

import com.ft_transcendence.company_jobs.Dtos.InterviewDto;
import com.ft_transcendence.company_jobs.Entities.Application;
import com.ft_transcendence.company_jobs.Entities.Interview;
import com.ft_transcendence.company_jobs.Exceptions.NotFoundException;
import com.ft_transcendence.company_jobs.mappers.InterviewMapper;
import com.ft_transcendence.company_jobs.repositories.ApplicationRepository;
import com.ft_transcendence.company_jobs.repositories.InterviewRepository;
import com.ft_transcendence.company_jobs.services.InterviewService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InterviewImpl implements InterviewService {

    private final InterviewRepository interviewRepository;
    private final ApplicationRepository applicationRepository;

    @Override
    @Transactional
    public InterviewDto createInterview(InterviewDto interviewDto) {
        Application application = this.applicationRepository.findById(interviewDto.id()).orElseThrow(
                ()-> new NotFoundException("Application not found for this interview")
        );
        return InterviewMapper.toDto(this.interviewRepository.save(InterviewMapper.toEntity(interviewDto, application)));
    }

    @Override
    @Transactional
    public InterviewDto editInterview(UUID interviewId, InterviewDto interviewDto) {
        Interview interview = this.interviewRepository.findById(interviewId).orElseThrow(
                ()-> new NotFoundException("interview not found for this interview")
        );



        return null;
    }
}
