package com.ft_transcendence.company_jobs.mappers;

import com.ft_transcendence.company_jobs.Dtos.OfferDto;
import com.ft_transcendence.company_jobs.Entities.Offer;

public class OfferMapper {
    static public OfferDto toDto(Offer offer) {
        if (offer == null)
            return null;
        return OfferDto.builder()
                .offerTitle(offer.getOfferTitle())
                .offerLocation(offer.getOfferLocation())
                .offerBio(offer.getOfferBio())
                .offerEndsAT(offer.getOfferEndsAt())
                .build();
    }
}
