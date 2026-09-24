package com.ft_transcendence.company_jobs.services;

import com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto;
import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.Entities.Member;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

public interface CompanyService {
    Company getCompanyById(UUID id);
    Company getCurrentCompany(UUID ownerId);
    Company createDraftCompany(UUID ownerId);
    Company updateCompanyProfile(UUID id, CompanyUpdateDto updateDto);
    Company updateCompanyProfile(UUID id, CompanyUpdateDto updateDto, UUID ownerId);
    Company createCompany(CompanyUpdateDto companyDto, UUID ownerId);
    Company createCompany(CompanyUpdateDto companyDto);
    Company createCompany(Company company);

    String uploadCompanyLogo(UUID companyId, MultipartFile file);

    String uploadCompanyPhoto(UUID companyId, MultipartFile file);

    void hireEmployee(UUID companyId, UUID userId);
    void fireEmployee(UUID companyId, UUID userId);
    List<Member> getCompanyMembers(UUID companyId);
}