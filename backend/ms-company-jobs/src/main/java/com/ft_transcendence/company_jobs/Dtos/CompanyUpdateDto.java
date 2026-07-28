package com.ft_transcendence.company_jobs.Dtos;

import jakarta.validation.constraints.Size;
import org.hibernate.validator.constraints.URL;
import java.util.List;

public record CompanyUpdateDto(
        String name,
        @Size(max = 2000, message = "Description cannot exceed 2000 characters")
        String description,
        @URL(message = "Logo must be a valid web link")
        String logoUrl,
        String bio,
        @URL(message = "Company URL must be a valid web link")
        String url,
        String companyOffers,
        String companyTeam,
        List<String> socialLinks,
        @Size(max = 3, message = "You can only upload a maximum of 3 photos")
        List<@URL(message = "Each photo must be a valid web link") String> photoUrls,
        
        String industry,
        String employees,
        String foundedDate,
        List<String> locations,
        List<String> techStack
) {}
