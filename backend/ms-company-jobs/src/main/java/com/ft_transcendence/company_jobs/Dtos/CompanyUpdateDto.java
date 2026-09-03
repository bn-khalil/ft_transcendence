package com.ft_transcendence.company_jobs.Dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.hibernate.validator.constraints.URL;
import java.util.List;

public record CompanyUpdateDto(
        @NotBlank(message = "Company name is required")
        String name,

        @NotBlank(message = "Description is required")
        @Size(max = 2000, message = "Description cannot exceed 2000 characters")
        String description,

        @NotBlank(message = "Logo URL is required")
        @URL(message = "Logo must be a valid web link")
        String logoUrl,

        @NotBlank(message = "Bio is required")
        String bio,

        @NotBlank(message = "Company URL is required")
        @URL(message = "Company URL must be a valid web link")
        String url,

        @NotBlank(message = "Company offers are required")
        String companyOffers,

        @NotBlank(message = "Company team details are required")
        String companyTeam,

        @NotBlank(message = "Company contact information is required")
        String companyContact,

        @NotBlank(message = "Industry is required")
        String industry,

        @NotBlank(message = "Employees count is required")
        String employees,

        @NotBlank(message = "Founded date is required")
        String foundedDate,

        @NotNull(message = "Social links cannot be missing")
        List<String> socialLinks,

        @NotNull(message = "Photo list cannot be missing")
        @Size(min = 3, max = 3, message = "You must upload exactly 3 photos")
        List<@NotBlank(message = "Photo URL cannot be blank") @URL(message = "Each photo must be a valid web link") String> photoUrls
) {}