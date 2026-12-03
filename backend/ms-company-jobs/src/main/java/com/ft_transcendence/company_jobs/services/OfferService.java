package com.ft_transcendence.company_jobs.services;

import com.ft_transcendence.company_jobs.Dtos.OfferDto;
import com.ft_transcendence.company_jobs.Dtos.OfferListDto;
import com.ft_transcendence.company_jobs.Dtos.OfferSummaryDto;
import com.ft_transcendence.company_jobs.Dtos.ResponsePage;
import com.ft_transcendence.company_jobs.enums.Categories;
import com.ft_transcendence.company_jobs.enums.JobTypes;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

public interface OfferService {
    ResponsePage<OfferSummaryDto> getAllOffers(String searchKey, List<Categories> categories, List<JobTypes> jobType, Double userLon, Double userLat, Pageable pageable);
    ResponsePage<OfferListDto> getOffersByCompany(UUID companyId, UUID callerCompanyId, Pageable pageable);
    OfferDto createNewOffer(OfferDto offerDto, UUID callerCompanyId);
    OfferDto getOfferById(UUID offerId);
    OfferDto editOffer(UUID offerId, OfferDto offerDto, UUID callerCompanyId);
    OfferDto closeOffer(UUID offerId, UUID callerCompanyId);
    void deleteOfferByCompany(UUID companyId, UUID offerId);
}
