package com.ft_transcendence.company_jobs.Dtos;

import jakarta.validation.constraints.Size;
import org.hibernate.validator.constraints.URL;
import java.util.List;

public record CompanyUpdateDto(
        String name,
        String description,
        String logoUrl,
        String bio,
        String url,
        String companyOffers,
        String companyTeam,
        String companyContact,
        String industry,
        String employees,
        String foundedDate,
        List<String> socialLinks,
        List<String> photoUrls
) {}