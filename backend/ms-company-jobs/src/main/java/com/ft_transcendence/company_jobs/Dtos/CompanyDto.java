package com.ft_transcendence.company_jobs.Dtos;
import java.util.List;
import java.util.UUID;

public record CompanyDto(
        UUID id,
        String name,
        String description,
        String logoUrl,
        String bio,
        String url,
        // String companyOffers,
        // String companyTeam,
        // String companyContact,
        String industry,
        String employees,
        String foundedDate,
        List<String> socialLinks,
        List<String> photoUrls,
        boolean isComplete
) {}