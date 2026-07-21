package com.ft_transcendence.company_jobs.services.Impl;

import com.ft_transcendence.company_jobs.Dtos.ApplicationDto;
import com.ft_transcendence.company_jobs.Dtos.ResponsePage;
import com.ft_transcendence.company_jobs.Entities.Application;
import com.ft_transcendence.company_jobs.Entities.Offer;
import com.ft_transcendence.company_jobs.Exceptions.NotFoundException;
import com.ft_transcendence.company_jobs.mappers.ApplicationMapper;
import com.ft_transcendence.company_jobs.repositories.ApplicationRepository;
import com.ft_transcendence.company_jobs.repositories.OfferRepository;
import com.ft_transcendence.company_jobs.services.ApplicationService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ApplicationServiceImpl implements ApplicationService {

    public final ApplicationRepository applicationRepository;
    public final OfferRepository offerRepository;

    @Override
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
    public ApplicationDto createNewApplication(ApplicationDto applicationDto) {
        Offer offer = this.offerRepository.findById(applicationDto.offerId()).orElseThrow(
                ()-> new NotFoundException("Offer Not Found!")
        );
        // check user applicant
        Application application = ApplicationMapper.toEntityWithoutReadyEntities(applicationDto);
        application.setOffer(offer);
        return ApplicationMapper.toDto(this.applicationRepository.save(application));
    }

    @Override
    public ApplicationDto getApplicationById(UUID applicationId) {
        return null;
    }

    @Override
    public ApplicationDto editOffer(UUID applicationId, ApplicationDto applicationDto) {
        return null;
    }
}
