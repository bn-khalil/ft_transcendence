package com.ft_transcendence.company_jobs.mappers;

import com.ft_transcendence.company_jobs.Dtos.OfferDto;
import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.Entities.Offer;
import com.ft_transcendence.company_jobs.utils.GeometryUtils;
import org.springframework.stereotype.Component;

@Component
public class OfferMapper {
    static public OfferDto toDto(Offer offer) {
        if (offer == null)
            return null;
        return OfferDto.builder()
                .id(offer.getId())
                .companyId(offer.getCompany().getId())
                .offerTitle(offer.getOfferTitle())
                .offerCityName(offer.getOfferCityName())
                .offerBio(offer.getOfferBio())
                .offerEndsAt(offer.getOfferEndsAt())
                .offerStartAt(offer.getCreatedAt())
                .jobType(offer.getOfferJobType())
                .offerRequirements(offer.getOfferRequirements())
                .offerCategories(offer.getOfferCategories())
                .offerResponsibilities(offer.getOfferResponsibilities())
                .offerAdditions(offer.getOfferAdditions())
                .longitude(offer.getOfferLocation().getX())
                .latitude(offer.getOfferLocation().getY())
                .build();
    }

    static public Offer toEntity(OfferDto offerDto, Company company) {
        if (offerDto == null)
            return null;
        return Offer.builder()
                .offerTitle(offerDto.offerTitle())
                .company(company)
                .offerCityName(offerDto.offerCityName())
                .offerBio(offerDto.offerBio())
                .offerEndsAt(offerDto.offerEndsAt())
                .offerJobType(offerDto.jobType())
                .offerRequirements(offerDto.offerRequirements())
                .offerCategories(offerDto.offerCategories())
                .offerResponsibilities(offerDto.offerResponsibilities())
                .offerAdditions(offerDto.offerAdditions())
                .offerLocation(GeometryUtils.createPoint(offerDto.longitude(), offerDto.latitude()))
                .build();
    }
}
