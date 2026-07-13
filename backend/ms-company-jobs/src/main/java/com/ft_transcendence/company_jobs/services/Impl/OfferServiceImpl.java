package com.ft_transcendence.company_jobs.services.Impl;

import com.ft_transcendence.company_jobs.Dtos.OfferDto;
import com.ft_transcendence.company_jobs.Entities.Offer;
import com.ft_transcendence.company_jobs.Exceptions.EmptyException;
<<<<<<< HEAD
=======
import com.ft_transcendence.company_jobs.Exceptions.NotFoundException;
import com.ft_transcendence.company_jobs.mappers.OfferMapper;
import com.ft_transcendence.company_jobs.repositories.OfferRepository;
>>>>>>> d0c1ed6d589d73ae9af77cb4e03368fedc5cef73
import com.ft_transcendence.company_jobs.services.OfferService;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class OfferServiceImpl implements OfferService {

    private final OfferRepository offerRepository;
    public OfferServiceImpl(
            OfferRepository offerRepository,
            OfferMapper offerMapper
    ){
        this.offerRepository = offerRepository;
    }

    @Override
<<<<<<< HEAD
    public OfferDto createNewOffer(Offer offer) {
        if (offer == null)
            throw new EmptyException("can't create an new offer with empty object");
        return null;
=======
    public OfferDto createNewOffer(OfferDto offerDto) {
        Offer offer = OfferMapper.toEntity(offerDto);
        Offer createdOffer = this.offerRepository.save(offer);
        return OfferMapper.toDto(createdOffer);
    }

    @Override
    public OfferDto getOfferById(UUID offerId) {
        Offer offer = this.offerRepository.findById(offerId).orElseThrow(
                () -> new NotFoundException("the offer with id " + offerId + "is not exists!" )
        );
        return OfferMapper.toDto(offer);
>>>>>>> d0c1ed6d589d73ae9af77cb4e03368fedc5cef73
    }

    @Override
    public OfferDto editOffer(UUID offerId, OfferDto offerDto) {
        Offer offer = this.offerRepository.findById(offerId).orElseThrow(
                () -> new NotFoundException("Offer Not Found!")
        );
        if (offerDto.offerTitle() != null)
            offer.setOfferTitle(offerDto.offerTitle());
        if (offerDto.offerBio() != null)
            offer.setOfferBio(offerDto.offerBio());
        if (offerDto.jobType() != null)
            offer.setOfferJobType(offerDto.jobType());
        if (offerDto.offerLocation() != null)
            offer.setOfferLocation(offerDto.offerLocation());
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
}
