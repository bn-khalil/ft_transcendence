package com.ft_transcendence.company_jobs.Controllers;

import com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto;
import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.Entities.Member;
import com.ft_transcendence.company_jobs.services.CompanyService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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

    @GetMapping("/companies/{id}")
    public ResponseEntity<Company> getCompany(@PathVariable UUID id) {
        return ResponseEntity.ok(companyService.getCompanyById(id));
    }

    @PutMapping("/companies/{id}")
    public ResponseEntity<Company> updateCompany(@PathVariable UUID id,
            @Valid @RequestBody CompanyUpdateDto updateDto) {
        return ResponseEntity.ok(companyService.updateCompanyProfile(id, updateDto));
    }

    @PostMapping("/companies/")
    public ResponseEntity<Company> createNewCompany(@Valid @RequestBody CompanyUpdateDto companyDto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(companyService.createCompany(companyDto));
    }

    @PostMapping("/companies/{id}/upload-logo")
    public ResponseEntity<String> uploadLogo(@PathVariable UUID id, @RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(companyService.uploadCompanyLogo(id, file));
    }

    @GetMapping("/companies/{companyId}/members")
    public ResponseEntity<List<Member>> getCompanyMembers(@PathVariable UUID companyId) {
        return ResponseEntity.ok(companyService.getCompanyMembers(companyId));
    }

    @PostMapping("/companies/{companyId}/members/{userId}")
    public ResponseEntity<String> hireEmployee(@PathVariable UUID companyId, @PathVariable UUID userId) {
        companyService.hireEmployee(companyId, userId);
        return ResponseEntity.ok("Employee Hired Successfully!");
    }

    @DeleteMapping("/companies/{companyId}/members/{userId}")
    public ResponseEntity<String> fireEmployee(@PathVariable UUID companyId, @PathVariable UUID userId) {
        companyService.fireEmployee(companyId, userId);
        return ResponseEntity.ok("Employee Removed Successfully!");
    }
}
