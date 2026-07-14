package com.ft_transcendence.company_jobs.services;

import com.ft_transcendence.company_jobs.Dtos.OfferDto;
import com.ft_transcendence.company_jobs.Dtos.ResponsePage;
import com.ft_transcendence.company_jobs.Entities.Offer;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface OfferService {
    ResponsePage<OfferDto> getAllOffers(String searchKey, Pageable pageable);
    OfferDto createNewOffer(OfferDto offerDto);
    OfferDto getOfferById(UUID offerId);
    OfferDto editOffer(UUID offerId, OfferDto offerDto);
}
