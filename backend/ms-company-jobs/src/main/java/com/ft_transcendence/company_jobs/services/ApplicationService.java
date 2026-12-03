package com.ft_transcendence.company_jobs.services;

import com.ft_transcendence.company_jobs.Dtos.*;
import com.ft_transcendence.company_jobs.enums.ApplicationStatus;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

public interface ApplicationService {
    ResponsePage<ApplicationDto> getAllApplicationsByOffer(UUID offerId, UUID callerCompanyId, Pageable pageable);
    ResponsePage<ApplicationCompanyDto> getAllApplicationsByUser(UUID userId, ApplicationStatus category, Pageable pageable);
    ResponsePage<ApplicationResDto> getAllApplicationsByCompany(UUID companyId, ApplicationStatus category, String search, Pageable pageable);
    ApplicationDto createNewApplication(ApplicationDto applicationDto, MultipartFile resume, UUID callerUserId);
    ApplicationsInterviewDto getApplicationById(UUID applicationId);
    ApplicationDto editApplication(UUID applicationId, ApplicationDto applicationDto);
    AppledDto getApplicationForUserAndOffer(UUID offerId, UUID userId);
    byte[] getResume(UUID applicationId, UUID callerUserId, UUID callerCompanyId);
    void deleteApplication(UUID applicationId, UUID callerUserId);
    void deleteAllByUserId(UUID userId);
}
