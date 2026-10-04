package com.ft_transcendence.company_jobs.Dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record CompanyUpdateDto(
        @NotBlank(message = "Company Name is required")
        String name,

        @NotBlank(message = "Description is required")
        String description,

        @NotBlank(message = "Company Logo is required")
        String logoUrl,

        String bio,

        @NotBlank(message = "Website URL is required")
        String url,

        String companyOffers,
        String companyTeam,
        String companyContact,

        @NotBlank(message = "Industry is required")
        String industry,

        @NotBlank(message = "Company Size is required")
        String employees,

        @NotBlank(message = "Founded Date is required")
        String foundedDate,

        @NotNull(message = "Social links are required")
        @Size(min = 5, max = 5, message = "5 social links required")
        List<String> socialLinks,

        @NotNull(message = "Photos are required")
        @Size(min = 3, max = 3, message = "3 workplace photos required")
        List<String> photoUrls
) {}