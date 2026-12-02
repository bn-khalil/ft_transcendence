package com.ft_transcendence.company_jobs.services.Impl;

import com.ft_transcendence.company_jobs.Dtos.InterviewDto;
import com.ft_transcendence.company_jobs.Entities.Application;
import com.ft_transcendence.company_jobs.Entities.Interview;
import com.ft_transcendence.company_jobs.Exceptions.ForbiddenException;
import com.ft_transcendence.company_jobs.Exceptions.NotFoundException;
import com.ft_transcendence.company_jobs.mappers.InterviewMapper;
import com.ft_transcendence.company_jobs.repositories.ApplicationRepository;
import com.ft_transcendence.company_jobs.repositories.InterviewRepository;
import com.ft_transcendence.company_jobs.services.InterviewService;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Objects;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InterviewImpl implements InterviewService {

    private final InterviewRepository interviewRepository;
    private final ApplicationRepository applicationRepository;

    private void checkCompanyOwner(Application application, UUID callerCompanyId) {
        if (callerCompanyId == null
                || application.getCompany() == null
                || !callerCompanyId.equals(application.getCompany().getId())) {
            throw new ForbiddenException("Company is not allowed to manage interviews for another company!");
        }
    }

    @Override
    @Transactional
    public InterviewDto createInterview(InterviewDto interviewDto, UUID callerCompanyId) {
        Application application = this.applicationRepository.findById(interviewDto.applicationId()).orElseThrow(
                () -> new NotFoundException("Application not found for this interview")
        );
        checkCompanyOwner(application, callerCompanyId);
        if (this.interviewRepository.existsByApplicationId(interviewDto.applicationId()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Interview already Booked");
        return InterviewMapper.toDto(this.interviewRepository.save(InterviewMapper.toEntity(interviewDto, application)));
    }

    @Override
    @Transactional(readOnly = true)
    public InterviewDto getInterviewWithApplication(UUID applicationId, UUID callerUserId, UUID callerCompanyId) {
        Application application = this.applicationRepository.findById(applicationId).orElseThrow(
                () -> new NotFoundException("Application not found for this interview")
        );
        boolean isUserOwner = callerUserId != null && callerUserId.equals(application.getUserId());
        boolean isCompanyOwner = callerCompanyId != null
                && application.getCompany() != null
                && callerCompanyId.equals(application.getCompany().getId());
        if (!isUserOwner && !isCompanyOwner) {
            throw new ForbiddenException("You are not allowed to view this interview!");
        }
        return InterviewMapper.toDto(this.interviewRepository.findByApplicationId(applicationId));
    }

    @Override
    @Transactional
    public InterviewDto editInterview(UUID interviewId, InterviewDto interviewDto, UUID callerCompanyId) {
        Interview interview = this.interviewRepository.findById(interviewId).orElseThrow(
                () -> new NotFoundException("Interview not found!")
        );
        if (interview.getApplication() == null) {
            throw new NotFoundException("Application not found for this interview");
        }
        checkCompanyOwner(interview.getApplication(), callerCompanyId);

        if (interviewDto == null) {
            throw new IllegalArgumentException("Invalid request body");
        }

        if (interviewDto.interviewDate() != null
                && !Objects.equals(interviewDto.interviewDate(), interview.getInterviewDate())) {
            if (!interviewDto.interviewDate().isAfter(LocalDateTime.now())) {
                throw new IllegalArgumentException("Interview date must be in the future");
            }
            interview.setInterviewDate(interviewDto.interviewDate());
        }
        if (interviewDto.status() != null && !Objects.equals(interviewDto.status(), interview.getStatus())) {
            interview.setStatus(interviewDto.status());
        }
        if (interviewDto.notes() != null && !Objects.equals(interviewDto.notes(), interview.getNotes())) {
            if (interviewDto.notes().length() > 500) {
                throw new IllegalArgumentException("Notes are too long (500 characters max)");
            }
            interview.setNotes(interviewDto.notes());
        }
        if (interviewDto.location() != null && !Objects.equals(interviewDto.location(), interview.getLocation())) {
            if (interviewDto.location().isBlank()) {
                throw new IllegalArgumentException("Location cannot be blank");
            }
            if (interviewDto.location().length() > 255) {
                throw new IllegalArgumentException("Location is too long (255 characters max)");
            }
            interview.setLocation(interviewDto.location());
        }

        return InterviewMapper.toDto(this.interviewRepository.save(interview));
    }

    @Override
    @Transactional
    public void deleteInterview(UUID interviewId, UUID callerCompanyId) {
        Interview interview = this.interviewRepository.findById(interviewId).orElseThrow(
                () -> new NotFoundException("Interview not found!")
        );
        if (interview.getApplication() == null) {
            throw new NotFoundException("Application not found for this interview");
        }
        checkCompanyOwner(interview.getApplication(), callerCompanyId);

        Application application = interview.getApplication();
        application.setInterview(null);
        this.interviewRepository.delete(interview);
    }
}
