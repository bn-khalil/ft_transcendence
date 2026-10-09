package com.ft_transcendence.company_jobs.services;

import com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto;
import com.ft_transcendence.company_jobs.Entities.Company;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

public interface CompanyService {
    Company getCompanyById(UUID id);

    Company getCurrentCompany(UUID ownerId);

    Company initializeCompany(UUID ownerId);

    Company updateCompanyProfile(UUID id, CompanyUpdateDto updateDto, UUID ownerId);

    String uploadImage(UUID companyId, MultipartFile file);

    // String uploadCompanyLogo(UUID companyId, MultipartFile file);

    // String uploadCompanyPhoto(UUID companyId, MultipartFile file);
}