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

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Objects;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InterviewImpl implements InterviewService {

    private final InterviewRepository interviewRepository;
    private final ApplicationRepository applicationRepository;

    @Override
    @Transactional
    public InterviewDto createInterview(InterviewDto interviewDto) {
        Application application = this.applicationRepository.findById(interviewDto.applicationId()).orElseThrow(
                ()-> new NotFoundException("Application not found for this interview")
        );
        if (this.interviewRepository.existsByApplicationId(interviewDto.applicationId()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Interview already Booked"); 
        return InterviewMapper.toDto(this.interviewRepository.save(InterviewMapper.toEntity(interviewDto, application)));
    }

    @Override
    public InterviewDto getInterviewWithApplication(UUID applicationId) {
       if (!this.applicationRepository.existsById(applicationId))
           throw new NotFoundException("Application not found for this interview");
        return InterviewMapper.toDto(this.interviewRepository.findByApplicationId(applicationId));
    }

    @Override
    @Transactional
    public InterviewDto editInterview(UUID interviewId, InterviewDto interviewDto) {
        Interview interview = this.interviewRepository.findById(interviewId).orElseGet(()->
                {
                    Application application = this.applicationRepository.findById(interviewDto.applicationId())
                            .orElseThrow(() -> new NotFoundException("Application not found for this interview"));
                    return InterviewMapper.toEntity(interviewDto, application);
                }
        );

        if (!Objects.equals(interviewDto.interviewDate(), interview.getInterviewDate())) {
            interview.setInterviewDate(interviewDto.interviewDate());
        }
        if (!Objects.equals(interviewDto.status(), interview.getStatus())) {
            interview.setStatus(interviewDto.status());
        }
        if (!Objects.equals(interviewDto.notes(), interview.getNotes())) {
            interview.setNotes(interviewDto.notes());
        }
        if (!Objects.equals(interviewDto.location(), interview.getLocation())) {
            interview.setLocation(interviewDto.location());
        }

        return InterviewMapper.toDto(this.interviewRepository.save(interview));
    }
}
