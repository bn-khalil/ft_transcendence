package com.ft_transcendence.company_jobs.services.Impl;

import com.ft_transcendence.company_jobs.Dtos.OfferDto;
import com.ft_transcendence.company_jobs.Entities.Offer;
import com.ft_transcendence.company_jobs.Exceptions.EmptyException;
import com.ft_transcendence.company_jobs.services.OfferService;

public class OfferServiceImpl implements OfferService {
    @Override
    public OfferDto createNewOffer(Offer offer) {
        if (offer == null)
            throw new EmptyException("can't create an new offer with empty object");
        return null;
    }
}
