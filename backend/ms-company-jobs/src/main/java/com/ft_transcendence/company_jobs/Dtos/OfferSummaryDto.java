package com.ft_transcendence.company_jobs.Dtos;

import com.ft_transcendence.company_jobs.Entities.Offer;

import lombok.Builder;

@Builder 
public record OfferSummaryDto (
    Offer offer,
    String companyName,
    String companyLogo
) {}
