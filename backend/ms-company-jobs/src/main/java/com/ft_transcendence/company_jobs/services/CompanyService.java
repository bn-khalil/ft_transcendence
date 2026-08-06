package com.ft_transcendence.company_jobs.services;

import com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto;
import com.ft_transcendence.company_jobs.Entities.Company;

import com.ft_transcendence.company_jobs.Entities.Member;
import java.util.List;
import java.util.UUID;

public interface CompanyService {
    Company getCompanyById(UUID id);
    Company updateCompanyProfile(UUID id, CompanyUpdateDto updateDto);
    Company createCompany(CompanyUpdateDto companyDto);
    Company createCompany(Company company);
    void hireEmployee(UUID companyId, UUID userId);
    void fireEmployee(UUID companyId, UUID userId);
    List<Member> getCompanyMembers(UUID companyId);
}
