package com.ft_transcendence.company_jobs.mappers;

import com.ft_transcendence.company_jobs.Dtos.CompanyResponseDto;
import com.ft_transcendence.company_jobs.Dtos.MemberResponseDto;
import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.Entities.Member;
import org.springframework.stereotype.Component;

@Component
public class CompanyMapper {

    public static CompanyResponseDto toDto(Company company) {
        if (company == null) {
            return null;
        }
        return CompanyResponseDto.builder()
                .id(company.getId())
                .ownerId(company.getOwnerId())
                .name(company.getName())
                .description(company.getDescription())
                .logoUrl(company.getLogoUrl())
                .bio(company.getBio())
                .url(company.getUrl())
                .industry(company.getIndustry())
                .employees(company.getEmployees())
                .foundedDate(company.getFoundedDate())
                .socialLinks(company.getSocialLinks())
                .photoUrls(company.getPhotoUrls())
                .isComplete(company.isComplete())
                .createdAt(company.getCreatedAt())
                .updatedAt(company.getUpdatedAt())
                .build();
    }

    public static MemberResponseDto toMemberDto(Member member) {
        if (member == null) {
            return null;
        }
        return MemberResponseDto.builder()
                .id(member.getId())
                .userId(member.getUserId())
                .companyId(member.getCompany() != null ? member.getCompany().getId() : null)
                .createdAt(member.getCreatedAt())
                .updatedAt(member.getUpdatedAt())
                .build();
    }
}
