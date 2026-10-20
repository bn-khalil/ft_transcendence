package com.ft_transcendence.company_jobs.Dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

public record CompanyUpdateDto(
        @NotBlank(message = "Company Name is required")
        String name,

        String description,

        @NotBlank(message = "Company Logo is required")
        String logoUrl,

        String bio,

        @Pattern(
                regexp = "^(?:https://[^\\s/$.?#].[^\\s]*)?$",
                message = "Website URL must be a valid https URL"
        )
        String url,

        String industry,

        String employees,

        String foundedDate,

        @Size(max = 5, message = "At most 5 social links allowed")
        List<@Pattern(
                regexp = "^(?:https://[^\\s/$.?#].[^\\s]*)?$",
                message = "Social links must be valid https URLs"
        ) String> socialLinks,

        @Size(max = 3, message = "At most 3 workplace photos allowed")
        List<String> photoUrls
) {}