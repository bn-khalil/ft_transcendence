package com.ft_transcendence.company_jobs.services.Impl;

import com.ft_transcendence.company_jobs.Dtos.OfferDto;
import com.ft_transcendence.company_jobs.Entities.Offer;
import com.ft_transcendence.company_jobs.mappers.OfferMapper;
import com.ft_transcendence.company_jobs.repositories.OfferRepository;
import com.ft_transcendence.company_jobs.services.OfferService;
import org.springframework.stereotype.Service;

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
        if (offerDto == null)
            throw new RuntimeException(); // should change

        Offer offer = OfferMapper.toEntity(offerDto);

        Offer createdOffer = this.offerRepository.save(offer);
        offerDto.id(createdOffer.getId());
        return null;
    }
}
