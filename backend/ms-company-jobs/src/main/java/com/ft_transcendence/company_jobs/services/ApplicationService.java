package com.ft_transcendence.company_jobs.services;

import com.ft_transcendence.company_jobs.Dtos.*;
import com.ft_transcendence.company_jobs.enums.ApplicationStatus;
import com.ft_transcendence.company_jobs.enums.Categories;
import com.ft_transcendence.company_jobs.enums.JobTypes;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

public interface ApplicationService {
    ResponsePage<ApplicationDto> getAllApplicationsByOffer(UUID offerId, Pageable pageable);
    ResponsePage<ApplicationCompanyDto> getAllApplicationsByUser(UUID userId, ApplicationStatus category, Pageable pageable);
    ResponsePage<ApplicationResDto> getAllApplicationsByCompany(UUID companyId, Pageable pageable);
    ApplicationDto createNewApplication(ApplicationDto applicationDto, MultipartFile resume);
    ApplicationsInterviewDto getApplicationById(UUID applicationId);
    ApplicationDto editOffer(UUID applicationId, ApplicationDto applicationDto);
    AppledDto getApplicationForUserAndOffer(UUID offerId, UUID userId);
    String getResumePathForApplication(UUID applicationId);
}
