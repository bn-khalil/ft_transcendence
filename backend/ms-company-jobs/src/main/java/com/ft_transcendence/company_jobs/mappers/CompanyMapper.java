package com.ft_transcendence.company_jobs.mappers;

import com.ft_transcendence.company_jobs.Dtos.CompanyResponseDto;
import com.ft_transcendence.company_jobs.Entities.Company;

public class CompanyMapper {

    public static CompanyResponseDto toDto(Company company) {
        if (company == null) {
            return null;
        }
        return new CompanyResponseDto(
                company.getId(),
                company.getOwnerId(),
                company.getName(),
                company.getDescription(),
                company.getLogoUrl(),
                company.getBio(),
                company.getUrl(),
                company.getIndustry(),
                company.getEmployees(),
                company.getFoundedDate(),
                company.getSocialLinks(),
                company.getPhotoUrls(),
                company.isComplete(),
                company.getCreatedAt(),
                company.getUpdatedAt()
        );
    }

}
