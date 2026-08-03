package com.ft_transcendence.company_jobs.Dtos;

import java.util.List;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CompanyUpdateDto(
//        @NotBlank(message = "company name is required")
//        @Size(max = 120, message = "name must be 120 characters or fewer")
        String name,
        
//        @Size(max = 2000, message = "description must be 2000 characters or fewer")
        String description,
        
//        @Pattern(regexp = "https?://.+", message = "logo url must be a valid http or https url")
        String logoUrl,
        
//        @Size(max = 5000, message = "bio must be 5000 characters or fewer")
        String bio,
        
//        @Pattern(regexp = "https?://.+", message = "url must be a valid http or https url")
        String url,
        
//        @Size(max = 5000, message = "company offers must be 5000 characters or fewer")
        String companyOffers,
        
//        @Size(max = 5000, message = "company team must be 5000 characters or fewer")
        String companyTeam,
        
//        @Size(max = 10, message = "a company can have up to 10 social links")
//        List<@Pattern(regexp = "https?://.+", message = "social links must be valid http or https urls") String> socialLinks,
        
//        @Size(max = 20, message = "a company can have up to 20 photos")
//        List<@Pattern(regexp = "https?://.+", message = "photo urls must be valid http or https urls") String> photoUrls,
        
//        @Size(max = 120, message = "industry must be 120 characters or fewer")
        String industry,
        
//        @Size(max = 50, message = "employees must be 50 characters or fewer")
        String employees,
        
//        @Size(max = 20, message = "founded date must be 20 characters or fewer")
        String foundedDate
) {}