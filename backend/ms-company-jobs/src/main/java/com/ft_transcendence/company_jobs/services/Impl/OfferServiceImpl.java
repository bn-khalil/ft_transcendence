package com.ft_transcendence.company_jobs.services.Impl;

import com.ft_transcendence.company_jobs.Dtos.OfferDto;
import com.ft_transcendence.company_jobs.Entities.Offer;
import com.ft_transcendence.company_jobs.Exceptions.EmptyException;
import com.ft_transcendence.company_jobs.Exceptions.NotFoundException;
import com.ft_transcendence.company_jobs.mappers.OfferMapper;
import com.ft_transcendence.company_jobs.repositories.OfferRepository;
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
    }
}
