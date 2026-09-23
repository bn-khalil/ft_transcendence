package com.ft_transcendence.company_jobs.Controllers;

import com.ft_transcendence.company_jobs.Dtos.CompanyDto;
import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.Entities.Member;
import com.ft_transcendence.company_jobs.services.CompanyService;

import org.springframework.jdbc.object.UpdatableSqlQuery;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import java.util.UUID;

@RestController
public class CompanyController {

    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
        this.companyService = companyService;
    }

    // @GetMapping("/companies/current")
    // public Company getCurrentCompany() {
    //     return companyService.getCurrentCompany();
    // }

    // @PostMapping("/companies/draft")
    // public Company createDraftCompany() {
    //     return companyService.createDraftCompany();
    // }

    @GetMapping("/companies/{id}")
    public CompanyDto getCompany(@PathVariable UUID id) {
        return companyService.getCompanyById(id);
    }

    @PostMapping
    public CompanyDto createNewCompany(@RequestBody CompanyDto companyDto) {
        return companyService.createCompany(companyDto);
    }

    @PutMapping("/companies/{id}")
    public Company updateCompany(@PathVariable UUID id, @RequestBody CompanyDto updateDto) {
        return companyService.updateCompanyProfile(id, updateDto);
    }

    @PostMapping("/companies/{id}/upload-logo")
    public String uploadLogo(@PathVariable UUID id, @RequestParam MultipartFile file) throws Exception {
        return companyService.uploadCompanyLogo(id, file);
    }

    // @GetMapping("/companies/{companyId}/members")
    // public List<Member> getCompanyMembers(@PathVariable UUID companyId) {
    //     return companyService.getCompanyMembers(companyId);
    // }

    // @PostMapping("/companies/{companyId}/members/{userId}")
    // public void hireEmployee(@PathVariable UUID companyId, @PathVariable UUID userId) {
    //     companyService.hireEmployee(companyId, userId);
    // }

    // @DeleteMapping("/companies/{companyId}/members/{userId}")
    // public void fireEmployee(@PathVariable UUID companyId, @PathVariable UUID userId) {
    //     companyService.fireEmployee(companyId, userId);
    // }

    @PostMapping("/companies/{id}/upload-photo")
    public String uploadPhoto(@PathVariable UUID id, @RequestParam MultipartFile file) throws Exception {
        return companyService.uploadCompanyPhoto(id, file);
   }
}