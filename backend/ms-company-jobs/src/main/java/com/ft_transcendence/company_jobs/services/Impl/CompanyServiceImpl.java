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
        if (updateDto.name() != null) existingCompany.setName(updateDto.name());
        if (updateDto.description() != null) existingCompany.setDescription(updateDto.description());
        if (updateDto.logoUrl() != null) existingCompany.setLogoUrl(updateDto.logoUrl());
        if (updateDto.bio() != null) existingCompany.setBio(updateDto.bio());
        if (updateDto.url() != null) existingCompany.setUrl(updateDto.url());
        if (updateDto.companyOffers() != null) existingCompany.setCompanyOffers(updateDto.companyOffers());
        if (updateDto.companyTeam() != null) existingCompany.setCompanyTeam(updateDto.companyTeam());
        if (updateDto.socialLinks() != null) existingCompany.setSocialLinks(updateDto.socialLinks());
        if (updateDto.photoUrls() != null) existingCompany.setPhotoUrls(updateDto.photoUrls());
        
        // NEW FIELDS ADDED HERE:
        if (updateDto.industry() != null) existingCompany.setIndustry(updateDto.industry());
        if (updateDto.employees() != null) existingCompany.setEmployees(updateDto.employees());
        if (updateDto.foundedDate() != null) existingCompany.setFoundedDate(updateDto.foundedDate());
        if (updateDto.locations() != null) existingCompany.setLocations(updateDto.locations());
        if (updateDto.techStack() != null) existingCompany.setTechStack(updateDto.techStack());

        return companyRepository.save(existingCompany);
    }

    @Override
    @Transactional
    public Company createCompany(Company company) {
        return companyRepository.save(company);
    }

}
