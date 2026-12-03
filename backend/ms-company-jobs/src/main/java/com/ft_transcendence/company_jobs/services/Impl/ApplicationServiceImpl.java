package com.ft_transcendence.company_jobs.services.Impl;

import com.ft_transcendence.company_jobs.Dtos.AppledDto;
import com.ft_transcendence.company_jobs.Dtos.ApplicationCompanyDto;
import com.ft_transcendence.company_jobs.Dtos.ApplicationDto;
import com.ft_transcendence.company_jobs.Dtos.ApplicationResDto;
import com.ft_transcendence.company_jobs.Dtos.ApplicationsInterviewDto;
import com.ft_transcendence.company_jobs.Dtos.ResponsePage;
import com.ft_transcendence.company_jobs.Entities.Application;
import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.Entities.Offer;
import com.ft_transcendence.company_jobs.Exceptions.ForbiddenException;
import com.ft_transcendence.company_jobs.Exceptions.NotFoundException;
import com.ft_transcendence.company_jobs.enums.ApplicationStatus;
import com.ft_transcendence.company_jobs.mappers.ApplicationMapper;
import com.ft_transcendence.company_jobs.repositories.ApplicationRepository;
import com.ft_transcendence.company_jobs.repositories.CompanyRepository;
import com.ft_transcendence.company_jobs.repositories.OfferRepository;
import com.ft_transcendence.company_jobs.services.ApplicationService;
import com.ft_transcendence.company_jobs.services.ResumeService;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor 
public class ApplicationServiceImpl implements ApplicationService {

    public final ApplicationRepository applicationRepository;
    public final OfferRepository offerRepository;
    public final ResumeService resumeService;
    public final CompanyRepository companyRepository;

    @Override
    @Transactional(readOnly = true)
    public ResponsePage<ApplicationDto> getAllApplicationsByOffer(UUID offerId, UUID callerCompanyId, Pageable pageable) {

        Offer offer = this.offerRepository.findById(offerId).orElseThrow(
                () -> new NotFoundException("Offer with this id not found!")
        );
        if (callerCompanyId == null || offer.getCompany() == null || !callerCompanyId.equals(offer.getCompany().getId()))
            throw new ForbiddenException("Company is not allowed to view applications for another company's offer!");

        Page<ApplicationDto> dtoPage = this.applicationRepository.findAllByOffer(offer, pageable).map(ApplicationMapper::toDto);
        return new ResponsePage<>(
                dtoPage.getContent(),
                dtoPage.getNumber(),
                dtoPage.getTotalPages(),
                dtoPage.getTotalElements(),
                dtoPage.getSize(),
                dtoPage.hasNext(),
                dtoPage.hasPrevious()
        );
    }

    @Override
    @Transactional
    public ResponsePage<ApplicationCompanyDto> getAllApplicationsByUser(UUID userId, ApplicationStatus status, Pageable pageable) {
        Page<ApplicationCompanyDto> dtoPage = this.applicationRepository.findAllByUserId(userId, status, pageable);
        return new ResponsePage<>(
                dtoPage.getContent(),
                dtoPage.getNumber(),
                dtoPage.getTotalPages(),
                dtoPage.getTotalElements(),
                dtoPage.getSize(),
                dtoPage.hasNext(),
                dtoPage.hasPrevious()
        );
    }

    @Override
    @Transactional(readOnly = true)
    public ResponsePage<ApplicationResDto> getAllApplicationsByCompany(UUID companyId, ApplicationStatus category, String search, Pageable pageable) {
        if (!this.companyRepository.existsById(companyId))
                throw new NotFoundException("Company Not Found!");
        boolean hasSearch = search != null && !search.trim().isEmpty();
        String pattern = hasSearch ? "%" + search.trim() + "%" : "";
        Page<ApplicationResDto> dtoPage = this.applicationRepository.findAllByCompanyId(companyId, category, hasSearch, pattern, pageable);
        return new ResponsePage<>(
                dtoPage.getContent(),
                dtoPage.getNumber(),
                dtoPage.getTotalPages(),
                dtoPage.getTotalElements(),
                dtoPage.getSize(),
                dtoPage.hasNext(),
                dtoPage.hasPrevious()
        );
    }

    @Override
    @Transactional
    public ApplicationDto createNewApplication(ApplicationDto applicationDto, MultipartFile resume, UUID callerUserId) {
        if (callerUserId == null || !callerUserId.equals(applicationDto.userId()))
            throw new ForbiddenException("You can only submit an application for yourself");

        Offer offer = this.offerRepository.findById(applicationDto.offerId()).orElseThrow(
                ()-> new NotFoundException("Offer Not Found!"));

        if (this.applicationRepository.existsByUserIdAndOffer(callerUserId, offer))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You already applied for this role");

        if (resume == null || resume.isEmpty())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Resume is required");
        

        if (offer.getOfferEndsAt() != null && offer.getOfferEndsAt().isBefore(LocalDateTime.now()))
            throw new ResponseStatusException(HttpStatus.GONE, "This offer has expired and is no longer available for applying");
        
        Company company = offer.getCompany();
        if (company == null)
            throw new NotFoundException("Offer company not found!");

        Application application = ApplicationMapper.toEntityWithoutReadyEntities(applicationDto, company);
        application.setOffer(offer);
        String resumePath = this.resumeService.uploadFile(resume);
        application.setResumeStoragePath(resumePath);
        try {
            return ApplicationMapper.toDto(this.applicationRepository.save(application));
        } catch (RuntimeException ex) {
            try {
                this.resumeService.deleteFile(resumePath);
            } catch (RuntimeException ignored) {
            }
            throw ex;
        }
    }

    @Override
    @Transactional(readOnly = true)
    public ApplicationsInterviewDto getApplicationById(UUID applicationId) {
        Application application = this.applicationRepository.findById(applicationId).orElseThrow(
                () -> new NotFoundException("Application Not Found!")
        );

        return ApplicationMapper.toApplicationsInterviewDto(application);
    }

    @Override
    @Transactional
    public ApplicationDto editApplication(UUID applicationId, ApplicationDto applicationDto) {
        Application application = this.applicationRepository.findById(applicationId).orElseThrow(
                () -> new NotFoundException("Application Not Found!")
        );
        if (applicationDto == null || applicationDto.reviewProcess() == null) {
            throw new IllegalArgumentException("reviewProcess is required");
        }

        application.setReviewProcess(applicationDto.reviewProcess());
        switch (applicationDto.reviewProcess()) {
            case INIT_REVIEW:
                application.setInReview(false);
                application.setInShortList(false);
                application.setInInterview(false);
                application.setHired(false);
                application.setRejected(false);
                break;
            case IN_REVIEW:
                application.setInReview(true);
                application.setInShortList(false);
                application.setInInterview(false);
                application.setHired(false);
                application.setRejected(false);
                break;
            case SHORTLISTED:
                application.setInReview(true);
                application.setInShortList(true);
                application.setInInterview(false);
                application.setHired(false);
                application.setRejected(false);
                break;
            case INTERVIEW:
                application.setInReview(true);
                application.setInShortList(true);
                application.setInInterview(true);
                application.setHired(false);
                application.setRejected(false);
                break;
            case HIRED:
                application.setInReview(true);
                application.setInShortList(true);
                application.setInInterview(true);
                application.setHired(true);
                application.setRejected(false);
                break;
            case REJECTED:
                application.setHired(false);
                application.setRejected(true);
                break;
        }
        return ApplicationMapper.toDto(this.applicationRepository.save(application));
    }

    @Override
    @Transactional(readOnly = true)
    public byte[] getResume(UUID applicationId, UUID callerUserId, UUID callerCompanyId) {
        Application application = this.applicationRepository.findById(applicationId).orElseThrow(
                () -> new NotFoundException("Application Not Found!")
        );
        boolean isUserOwner = callerUserId != null && callerUserId.equals(application.getUserId());
        boolean isCompanyOwner = callerCompanyId != null
                && application.getCompany() != null
                && callerCompanyId.equals(application.getCompany().getId());
        if (!isUserOwner && !isCompanyOwner) {
            throw new ForbiddenException("You are not allowed to access this application!");
        }
        String resumePath = application.getResumeStoragePath();
        if (resumePath == null || resumePath.isBlank()) {
            throw new NotFoundException("Resume Not Found!");
        }
        return this.resumeService.getFile(resumePath);
    }

    @Override
    @Transactional(readOnly = true)
    public AppledDto getApplicationForUserAndOffer(UUID offerId, UUID userId) {
        Offer offer = this.offerRepository.findById(offerId).orElseThrow(
                ()-> new NotFoundException("Offer Not Found!")
        );
        boolean isApplyed = this.applicationRepository.existsByUserIdAndOffer(userId, offer);
        AppledDto dto =  AppledDto.builder()
            .isApplyed(isApplyed)
            .build();
        return dto;
    }

    @Override
    @Transactional
    public void deleteApplication(UUID applicationId, UUID callerUserId) {
        Application application = this.applicationRepository.findById(applicationId).orElseThrow(
                () -> new NotFoundException("Application Not Found!")
        );
        if (callerUserId == null || !callerUserId.equals(application.getUserId()))
            throw new ForbiddenException("You are not allowed to delete this application!");

        String resumeKey = application.getResumeStoragePath();
        this.applicationRepository.delete(application);
        this.applicationRepository.flush();
        this.resumeService.deleteFile(resumeKey);
    }

    @Override
    @Transactional
    public void deleteAllByUserId(UUID userId) {
        List<Application> applications = this.applicationRepository.findAllByUserId(userId);
        if (applications.isEmpty()) {
            return;
        }

        List<String> resumeKeys = applications.stream()
                .map(Application::getResumeStoragePath)
                .filter(path -> path != null && !path.isBlank())
                .toList();

        this.applicationRepository.deleteAll(applications);
        this.applicationRepository.flush();

        for (String key : resumeKeys) {
            this.resumeService.deleteFile(key);
        }
    }
}
