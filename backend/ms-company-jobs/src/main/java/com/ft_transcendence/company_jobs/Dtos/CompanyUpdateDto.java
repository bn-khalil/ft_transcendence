package com.ft_transcendence.company_jobs.Dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.AssertTrue;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

public record CompanyUpdateDto(
        @NotBlank(message = "Company Name is required")
        @Size(min = 3, max = 20, message = "Company name must be between 3 and 20 characters")
        String name,
        @NotBlank(message = "Description is required")
        @Size(max = 500, message = "Description must be at most 500 characters")
        String description,
        @NotBlank(message = "Company Logo is required")
        @Pattern(regexp = "^(?:https?://|/(?!/))[\\s\\S]*$", message = "Company logo must be a valid image URL")
        String logoUrl,
        String bio,
        @Pattern(regexp = "^(https://\\S+)?$", message = "Website must start with HTTPS")
        String url,
        String industry,
        String employees,
        String foundedDate,
        @Size(max = 5, message = "At most 5 social links allowed")
        List<@Pattern(regexp = "^(https://\\S+)?$", message = "Social links must start with HTTPS") String> socialLinks,
        @Size(max = 3, message = "At most 3 workplace photos allowed")
        List<String> photoUrls
) {
    public CompanyUpdateDto {
        name = trim(name);
        description = trim(description);
        logoUrl = trim(logoUrl);
        bio = trim(bio);
        url = trim(url);
        industry = trim(industry);
        employees = trim(employees);
        foundedDate = trim(foundedDate);
    }

    @AssertTrue(message = "Date founded must be a valid date today or in the past")
    public boolean isFoundedDateValid() {
        if (foundedDate == null || foundedDate.isEmpty()) {
            return true;
        }
        try {
            return !LocalDate.parse(foundedDate).isAfter(LocalDate.now());
        } catch (DateTimeParseException exception) {
            return false;
        }
    }

    private static String trim(String value) {
        if (value == null) {
            return null;
        }
        return value.trim();
    }
}
