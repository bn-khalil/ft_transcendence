package com.ft_transcendence.company_jobs.services;

import com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto;
import com.ft_transcendence.company_jobs.Dtos.CompanyResponseDto;
import com.ft_transcendence.company_jobs.Dtos.ResponsePage;
import com.ft_transcendence.company_jobs.Entities.Company;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

public interface CompanyService {
    
    Company getCompanyById(UUID id);
    ResponsePage<CompanyResponseDto> getAllCompleteCompanies(String name, Pageable pageable);
    Company initializeCompany(UUID ownerId);
    Company updateCompanyProfile(UUID id, CompanyUpdateDto updateDto);
    String uploadImage(UUID companyId, MultipartFile file);
    byte[] getImage(UUID companyId, String filename);
    void deleteImage(UUID companyId, String filename);
    void deleteCompany(UUID id);
    Company getCurrentCompany(UUID ownerId);

}
