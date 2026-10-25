package com.ft_transcendence.company_jobs.Dtos;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.net.URI;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;

public record CompanyUpdateDto(
        @NotBlank(message = "Company Name is required")
        @Size(min = 3, max = 20, message = "Company name must be between 3 and 20 characters")
        String name,
        @Size(max = 500, message = "Description must be at most 500 characters")
        String description,
        @NotBlank(message = "Company Logo is required")
        @Pattern(regexp = "^(?:https?://|/(?!/))[\\s\\S]*$", message = "Company logo must be a valid image URL")
        String logoUrl,
        String bio,
        String url,
        String industry,
        String employees,
        @Pattern(regexp = "^(?:\\d{4}-\\d{2}-\\d{2})?$", message = "Founded Date must include a valid day, month, and year")
        String foundedDate,
        @Size(max = 5, message = "At most 5 social links allowed")
        List<String> socialLinks,
        @Size(max = 3, message = "At most 3 workplace photos allowed")
        List<@jakarta.validation.constraints.NotNull(message = "Photo URL cannot be null") String> photoUrls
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
        if (socialLinks != null) socialLinks = socialLinks.stream().map(CompanyUpdateDto::trim).toList();
        if (photoUrls != null) photoUrls = photoUrls.stream().map(CompanyUpdateDto::trim).toList();
    }

    @AssertTrue(message = "Founded Date must be a real calendar date")
    public boolean isFoundedDateValid() {
        if (foundedDate == null || foundedDate.isEmpty()) return true;
        try {
            LocalDate.parse(foundedDate);
            return true;
        } catch (DateTimeParseException e) {
            return false;
        }
    }

    @AssertTrue(message = "Website and social links must be valid HTTPS URLs")
    public boolean isLinksValid() {
        return (url == null || url.isEmpty() || isWebUrl(url))
                && (socialLinks == null || socialLinks.stream().allMatch(link ->
                    link != null && (link.isEmpty() || isWebUrl(link))));
    }

    private static boolean isWebUrl(String value) {
        try {
            URI uri = URI.create(value);
            return uri.getHost() != null && "https".equals(uri.getScheme());
        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    private static String trim(String value) {
        return value == null ? null : value.trim();
    }
}
