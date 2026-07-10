package com.ft_transcendence.company_jobs.services;

import com.ft_transcendence.company_jobs.Dtos.OfferDto;
import com.ft_transcendence.company_jobs.Entities.Offer;

public interface OfferService {
    OfferDto createNewOffer(OfferDto offerDto);
}
