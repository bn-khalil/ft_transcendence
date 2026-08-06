package com.ft_transcendence.company_jobs.Dtos;

import java.util.List;
// import jakarta.validation.constraints.NotBlank;
// import jakarta.validation.constraints.Size;

public record CompanyUpdateDto(
        String name,

        String description,

        String logoUrl,

        String bio,

        String url,

        // String companyOffers,

        String companyTeam,

        List<String> socialLinks,

        String industry,

        String employees,

        String foundedDate
) {}