package com.ft_transcendence.company_jobs.services.Impl;

import com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto;
import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.services.CompanyService;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class CompanyServiceImpl implements CompanyService {

    @Override
    public Company updateCompanyProfile(UUID id, CompanyUpdateDto updateDto) {
        
        return new Company();
    }
}