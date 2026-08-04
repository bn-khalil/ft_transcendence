package com.ft_transcendence.company_jobs.Dtos;

import java.util.List;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CompanyUpdateDto(
        @NotBlank(message = "company name is required")
        @Size(max = 120, message = "name must be 120 characters or fewer")
        String name,

        @Size(max = 2000, message = "description must be 2000 characters or fewer")
        String description,

<<<<<<< HEAD
        // FIX 1: Removed the http:// regex so it can accept relative paths like /api/v1/uploads/logo.png
        @Size(max = 5000, message = "logo url must be 5000 characters or fewer")
=======
        @Pattern(regexp = "https?://.+", message = "logo url must be a valid http or https url")
>>>>>>> c82538f34c6204a894dcd0ef8f4ebbc9d646709b
        String logoUrl,

        @Size(max = 5000, message = "bio must be 5000 characters or fewer")
        String bio,

        @Pattern(regexp = "https?://.+", message = "url must be a valid http or https url")
        String url,

        @Size(max = 5000, message = "company offers must be 5000 characters or fewer")
        String companyOffers,

        @Size(max = 5000, message = "company team must be 5000 characters or fewer")
        String companyTeam,

<<<<<<< HEAD
        // FIX 2: Removed the http:// regex so users can type just their usernames as the UI allows
        @Size(max = 10, message = "a company can have up to 10 social links")
        List<String> socialLinks,
=======
        @Size(max = 10, message = "a company can have up to 10 social links")
        List<@Pattern(regexp = "https?://.+", message = "social links must be valid http or https urls") String> socialLinks,
>>>>>>> c82538f34c6204a894dcd0ef8f4ebbc9d646709b

        @Size(max = 20, message = "a company can have up to 20 photos")
        List<@Pattern(regexp = "https?://.+", message = "photo urls must be valid http or https urls") String> photoUrls,

        @Size(max = 120, message = "industry must be 120 characters or fewer")
        String industry,

        @Size(max = 50, message = "employees must be 50 characters or fewer")
        String employees,

        @Size(max = 20, message = "founded date must be 20 characters or fewer")
        String foundedDate
) {}