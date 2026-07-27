package com.ft_transcendence.company_jobs.services.Impl;

import com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto;
import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.Exceptions.NotFoundException;
import com.ft_transcendence.company_jobs.repositories.CompanyRepository;
import com.ft_transcendence.company_jobs.services.CompanyService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;

@Service
public class CompanyServiceImpl implements CompanyService {

    private final CompanyRepository companyRepository;

    public CompanyServiceImpl(CompanyRepository companyRepository) {
        this.companyRepository = companyRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public Company getCompanyById(UUID id) {
        return companyRepository.findById(id).orElseThrow(
                () -> new NotFoundException("Company not found with ID: " + id)
        );
    }

    @Override
    @Transactional
    public Company updateCompanyProfile(UUID id, CompanyUpdateDto updateDto) {
        Company existingCompany = getCompanyById(id);

        if (updateDto.description() != null) existingCompany.setDescription(updateDto.description());
        if (updateDto.logoUrl() != null) existingCompany.setLogoUrl(updateDto.logoUrl());
        if (updateDto.bio() != null) existingCompany.setBio(updateDto.bio());
        if (updateDto.url() != null) existingCompany.setUrl(updateDto.url());
        // if (updateDto.companyStack() != null) existingCompany.setCompanyStack(updateDto.companyStack());
        if (updateDto.companyOffers() != null) existingCompany.setCompanyOffers(updateDto.companyOffers());
        if (updateDto.companyTeam() != null) existingCompany.setCompanyTeam(updateDto.companyTeam());
        if (updateDto.companyContact() != null) existingCompany.setCompanyContact(updateDto.companyContact());
        if (updateDto.photoUrls() != null) existingCompany.setPhotoUrls(updateDto.photoUrls());

        return companyRepository.save(existingCompany);
    }
}