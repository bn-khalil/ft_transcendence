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
@CrossOrigin(origins = "*")
@RequestMapping("/companies")
public class CompanyController {

    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
        this.companyService = companyService;
    }

    @GetMapping("/current")
    public ResponseEntity<Company> getCurrentCompany() {
        return ResponseEntity.ok(companyService.getCurrentCompany());
    }

    @PostMapping("/draft")
    public ResponseEntity<Company> createDraftCompany() {
        return ResponseEntity.status(HttpStatus.CREATED).body(companyService.createDraftCompany());
    }

    // get company details by id
    @GetMapping("/{id}")
    public ResponseEntity<Company> getCompany(@PathVariable UUID id) {
        Company company = companyService.getCompanyById(id);
        return ResponseEntity.ok(company);
    }

    // create a new company
    @PostMapping
    public ResponseEntity<Company> createNewCompany(
            @Valid @RequestBody CompanyUpdateDto companyDto
    ) {
        Company createdCompany = companyService.createCompany(companyDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdCompany);
    }

    // update existing company profile
    @PutMapping("/{id}")
    public ResponseEntity<Company> updateCompany(
            @PathVariable UUID id,
            @Valid @RequestBody CompanyUpdateDto updateDto
    ) {
        Company updatedCompany = companyService.updateCompanyProfile(id, updateDto);
        return ResponseEntity.ok(updatedCompany);
    }

    // upload company logo
    @PostMapping("/{id}/upload-logo")
    public ResponseEntity<String> uploadLogo(
            @PathVariable UUID id,
            @RequestParam("file") MultipartFile file
    ) {
        String logoUrl = companyService.uploadCompanyLogo(id, file);
        return ResponseEntity.ok(logoUrl);
    }

    // get all members of a company
    @GetMapping("/{companyId}/members")
    public ResponseEntity<List<Member>> getCompanyMembers(@PathVariable UUID companyId) {
        List<Member> members = companyService.getCompanyMembers(companyId);
        return ResponseEntity.ok(members);
    }

    // hire and  add member to a company
    @PostMapping("/{companyId}/members/{userId}")
    public ResponseEntity<String> hireEmployee(
            @PathVariable UUID companyId,
            @PathVariable UUID userId
    ) {
        companyService.hireEmployee(companyId, userId);
        return ResponseEntity.ok("Employee Hired Successfully!");
    }

    // fire and remove member from a company
    @DeleteMapping("/{companyId}/members/{userId}")
    public ResponseEntity<String> fireEmployee(
            @PathVariable UUID companyId,
            @PathVariable UUID userId
    ) {
        companyService.fireEmployee(companyId, userId);
        return ResponseEntity.ok("Employee Removed Successfully!");
    }

    @PostMapping("/{id}/upload-photo")
    public ResponseEntity<String> uploadPhoto(
            @PathVariable UUID id,
            @RequestParam("file") MultipartFile file
    ) {
        // Hand the file to the worker we just built, and get the link back
        String photoUrl = companyService.uploadCompanyPhoto(id, file);

        // Send the link back to the React website
        return ResponseEntity.ok(photoUrl);
    }
}
