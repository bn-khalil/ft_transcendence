package com.ft_transcendence.company_jobs.mappers;

import com.ft_transcendence.company_jobs.Dtos.OfferDto;
import com.ft_transcendence.company_jobs.Entities.Offer;
import org.springframework.stereotype.Component;

@Component
public class OfferMapper {
    static public OfferDto toDto(Offer offer) {
        if (offer == null)
            return null;
        return OfferDto.builder()
                .id(offer.getId())
                .offerTitle(offer.getOfferTitle())
                .offerLocation(offer.getOfferLocation())
                .offerBio(offer.getOfferBio())
                .offerEndsAT(offer.getOfferEndsAt())
                .build();
    }

    static public Offer toEntity(OfferDto offerDto) {
        if (offerDto == null)
            return null;
        return Offer.builder()
                .offerTitle(offerDto.offerTitle())
                .offerLocation(offerDto.offerLocation())
                .offerBio(offerDto.offerBio())
                .offerEndsAt(offerDto.offerEndsAT())

                .build();
    }
}
