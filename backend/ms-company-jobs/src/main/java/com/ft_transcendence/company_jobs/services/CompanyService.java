package com.ft_transcendence.company_jobs.services;

import com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto;
import com.ft_transcendence.company_jobs.Entities.Company;
import java.util.UUID;

public interface CompanyService {
    Company getCompanyById(UUID id);
    Company updateCompanyProfile(UUID id, CompanyUpdateDto updateDto);
    Company createCompany(Company company);
}
