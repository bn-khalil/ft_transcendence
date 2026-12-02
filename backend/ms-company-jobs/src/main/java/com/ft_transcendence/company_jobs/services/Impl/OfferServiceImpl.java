package com.ft_transcendence.company_jobs.services.Impl;

import com.ft_transcendence.company_jobs.Dtos.OfferDto;
import com.ft_transcendence.company_jobs.Dtos.OfferListDto;
import com.ft_transcendence.company_jobs.Dtos.OfferSummaryDto;
import com.ft_transcendence.company_jobs.Dtos.ResponsePage;
import com.ft_transcendence.company_jobs.Entities.Application;
import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.Entities.Offer;
import com.ft_transcendence.company_jobs.Exceptions.ForbiddenException;
import com.ft_transcendence.company_jobs.Exceptions.NotFoundException;
import com.ft_transcendence.company_jobs.enums.Categories;
import com.ft_transcendence.company_jobs.enums.JobTypes;
import com.ft_transcendence.company_jobs.mappers.OfferMapper;
import com.ft_transcendence.company_jobs.repositories.CompanyRepository;
import com.ft_transcendence.company_jobs.repositories.OfferRepository;
import com.ft_transcendence.company_jobs.services.OfferService;
import com.ft_transcendence.company_jobs.services.ResumeService;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OfferServiceImpl implements OfferService {

    private final OfferRepository offerRepository;
    private final CompanyRepository companyRepository;
    private final ResumeService resumeService;

    @Transactional(readOnly = true)
    @Override
    public ResponsePage<OfferSummaryDto> getAllOffers(String searchKey, List<Categories> categories, List<JobTypes> jobTypes, Double userLon, Double userLat, Pageable pageable) {
        boolean hasSearch = searchKey != null && !searchKey.trim().isEmpty();
        String pattern = null;
        if (hasSearch)
            pattern = "%" + searchKey.trim() + "%";
        Page<OfferSummaryDto> dtoPage = this.offerRepository.searchOffers(hasSearch, pattern, jobTypes, categories, userLon, userLat, pageable);
    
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
    public ResponsePage<OfferListDto> getOffersByCompany(UUID companyId, UUID callerCompanyId, Pageable pageable) {
        if (callerCompanyId != null && !callerCompanyId.equals(companyId)) {
            throw new ForbiddenException("Company is not allowed to view offers for another company!");
        }
        if (!this.companyRepository.existsById(companyId))
            throw new NotFoundException("Company Not Found!");
        Page<OfferListDto> offers = this.offerRepository.getOffers(companyId, pageable);
        return new ResponsePage<>(
                offers.getContent(),
                offers.getNumber(),
                offers.getTotalPages(),
                offers.getTotalElements(),
                offers.getSize(),
                offers.hasNext(),
                offers.hasPrevious()
        );
    }


    @Override
    public OfferDto createNewOffer(OfferDto offerDto, UUID callerCompanyId) {
        if (callerCompanyId == null || !callerCompanyId.equals(offerDto.companyId())) {
            throw new ForbiddenException("Company is not allowed to create offers for another company!");
        }
        Company company = this.companyRepository.findById(offerDto.companyId()).orElseThrow(
                ()-> new NotFoundException("Company Not Found!")
        );
        Offer offer = OfferMapper.toEntity(offerDto, company);
        Offer createdOffer = this.offerRepository.save(offer);
        return OfferMapper.toDto(createdOffer);
    }

    @Override
    public OfferDto getOfferById(UUID offerId) {
        Offer offer = this.offerRepository.findById(offerId).orElseThrow(
                () -> new NotFoundException("the offer with id " + offerId + "is not exists!" )
        );
        return OfferMapper.toDto(offer);
    }

    @Override
    @Transactional
    public OfferDto editOffer(UUID offerId, OfferDto offerDto, UUID callerCompanyId) {
        Offer offer = this.offerRepository.findById(offerId).orElseThrow(
                () -> new NotFoundException("Offer Not Found!")
        );
        if (callerCompanyId == null || offer.getCompany() == null || !callerCompanyId.equals(offer.getCompany().getId())) {
            throw new ForbiddenException("Company is not allowed to edit this offer!");
        }
        if (offerDto.offerTitle() != null)
            offer.setOfferTitle(offerDto.offerTitle());
        if (offerDto.offerBio() != null)
            offer.setOfferBio(offerDto.offerBio());
        if (offerDto.jobType() != null)
            offer.setOfferJobType(offerDto.jobType());
        if (offerDto.offerCityName() != null)
            offer.setOfferCityName(offerDto.offerCityName());
        if (offerDto.offerEndsAt() != null)
            offer.setOfferEndsAt(offerDto.offerEndsAt());

        if (offerDto.offerAdditions() != null){
            offer.getOfferAdditions().clear();
            offer.setOfferAdditions(offerDto.offerAdditions());
        }

        if (offerDto.offerCategories() != null){
            offer.getOfferCategories().clear();
            offer.setOfferCategories(offerDto.offerCategories());
        }

        if (offerDto.offerRequirements() != null){
            offer.getOfferRequirements().clear();
            offer.setOfferRequirements(offerDto.offerRequirements());
        }

        return OfferMapper.toDto(this.offerRepository.save(offer));
    }

    @Override
    @Transactional
    public void deleteOfferByCompany(UUID companyId, UUID offerId){
        Offer offer = this.offerRepository.findById(offerId).orElseThrow(
            () -> new NotFoundException("Offer Not Found!")
        );
        if (offer.getCompany() == null || !companyId.equals(offer.getCompany().getId()))
            throw new ForbiddenException("Company is not allowed to delete this offer!");
        
        List<String> resumeKeys = offer.getApplications() == null
            ? List.of()
            : offer.getApplications().stream()
                .map(Application::getResumeStoragePath)
                .filter(path -> path != null && !path.isBlank())
                .toList();

        this.offerRepository.delete(offer);
        this.offerRepository.flush();

        for (String key : resumeKeys) {
            this.resumeService.deleteFile(key);
        }
    }
}