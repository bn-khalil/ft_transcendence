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
import com.ft_transcendence.company_jobs.Exceptions.NotFoundException;
import com.ft_transcendence.company_jobs.enums.ApplicationStatus;
import com.ft_transcendence.company_jobs.mappers.ApplicationMapper;
import com.ft_transcendence.company_jobs.repositories.ApplicationRepository;
import com.ft_transcendence.company_jobs.repositories.CompanyRepository;
import com.ft_transcendence.company_jobs.repositories.OfferRepository;
import com.ft_transcendence.company_jobs.services.ApplicationService;
import com.ft_transcendence.company_jobs.services.ResumeService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ApplicationServiceImpl implements ApplicationService {

    public final ApplicationRepository applicationRepository;
    public final OfferRepository offerRepository;
    public final ResumeService resumeService;
    public final CompanyRepository companyRepository;

    @Override
    @Transactional
    public ResponsePage<ApplicationDto> getAllApplicationsByOffer(UUID offerId, Pageable pageable) {

        Offer offer = this.offerRepository.findById(offerId).orElseThrow(
                () -> new NotFoundException("Offer with this id not found!")
        );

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
        // note check for user id from other service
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
    @Transactional
    public ResponsePage<ApplicationResDto> getAllApplicationsByCompany(UUID companyId, Pageable pageable) {
        Company company = this.companyRepository.findById(companyId).orElseThrow(
                ()-> new NotFoundException("Company Not Found!")
        );
        Page<ApplicationResDto> dtoPage = this.applicationRepository.findAllByCompanyId(companyId, pageable);


        // should add fetch the user name and user image from user service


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
    public ApplicationDto createNewApplication(ApplicationDto applicationDto, MultipartFile resume) {
        Offer offer = this.offerRepository.findById(applicationDto.offerId()).orElseThrow(
                ()-> new NotFoundException("Offer Not Found!")
        );
        Company company = this.companyRepository.findById(applicationDto.companyId()).orElseThrow(
                ()-> new NotFoundException("Company Not Found!")
        );
        // check user applicant
        Application application = ApplicationMapper.toEntityWithoutReadyEntities(applicationDto, company);
        application.setOffer(offer);
        application.setResumeStoragePath(this.resumeService.uploadFile(resume));
        return ApplicationMapper.toDto(this.applicationRepository.save(application));
    }

    @Override
    public ApplicationsInterviewDto getApplicationById(UUID applicationId) {
        Application application = this.applicationRepository.findById(applicationId).orElseThrow(
                () -> new NotFoundException("Application Not Found!")
        );

        return ApplicationMapper.toApplicationsInterviewDto(application);
    }

    @Override
    @Transactional
    public ApplicationDto editOffer(UUID applicationId, ApplicationDto applicationDto) {
        Application application = this.applicationRepository.findById(applicationId).orElseThrow(
                () -> new NotFoundException("Application Not Found!")
        );
        if (applicationDto.reviewProcess() != null) {
            application.setReviewProcess(applicationDto.reviewProcess());

            application.setInReview(false);
            application.setInShortList(false);
            application.setInInterview(false);
            application.setHired(false);
            application.setRejected(false);

            switch (applicationDto.reviewProcess()) {
                case IN_REVIEW:
                    application.setInReview(true);
                    break;
                case SHORTLISTED:
                    application.setInReview(true);
                    application.setInShortList(true);
                    break;
                case INTERVIEW:
                    application.setInReview(true);
                    application.setInShortList(true);
                    application.setInInterview(true);
                    break;
                case HIRED:
                    application.setInReview(true);
                    application.setInShortList(true);
                    application.setInInterview(true);
                    application.setHired(true);
                    break;
                case REJECTED:
                    application.setRejected(true);
                    break;
            }
        }
        if (applicationDto.applicationEmail() != null && !applicationDto.applicationEmail().isBlank()) {
            application.setApplicationEmail(applicationDto.applicationEmail());
        }

        if (applicationDto.applicationPhone() != null && !applicationDto.applicationPhone().isBlank()) {
            application.setApplicationPhone(applicationDto.applicationPhone());
        }

        if (applicationDto.applicationUrls() != null) {
            application.setApplicationUrls(applicationDto.applicationUrls());
        }
        return ApplicationMapper.toDto(this.applicationRepository.save(application));
    }

    @Override
    public String getResumePathForApplication(UUID applicationId) {
        Application application = this.applicationRepository.findById(applicationId).orElseThrow(
                () -> new NotFoundException("Application Not Found!")
        );
        return application.getResumeStoragePath();
    }

    @Override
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
}
