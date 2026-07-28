package com.ft_transcendence.company_jobs.Controllers;

import com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto;
import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.services.CompanyService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.UUID;

@RestController
@RequestMapping("/companies")
@CrossOrigin(origins = "*")
public class CompanyController {
    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
        this.companyService = companyService;
    }

    @GetMapping("/{id}")
    public ResponseEntity<Company> getCompany(@PathVariable UUID id) {
        return ResponseEntity.ok(companyService.getCompanyById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Company> updateCompany(@PathVariable UUID id, @Valid @RequestBody CompanyUpdateDto updateDto) {
        return ResponseEntity.ok(companyService.updateCompanyProfile(id, updateDto));
    }

    @PostMapping
    public ResponseEntity<Company> createNewCompany(@Valid @RequestBody Company company) {
        return ResponseEntity.ok(companyService.createCompany(company));
    }

    @PostMapping("/{companyId}/members/{userId}")
    public ResponseEntity<String> hireEmployee(@PathVariable UUID companyId, @PathVariable UUID userId) {
        return ResponseEntity.ok("Employee Hired Successfully!");
    }

    @DeleteMapping("/{companyId}/members/{userId}")
    public ResponseEntity<String> fireEmployee(@PathVariable UUID companyId, @PathVariable UUID userId) {
        return ResponseEntity.ok("Employee Removed Successfully!");
    }

    @PostMapping("/{id}/upload-logo")
    public ResponseEntity<String> uploadLogo(@PathVariable UUID id, @RequestParam("file") MultipartFile file) {
        if (file.isEmpty() || file.getContentType() == null || !file.getContentType().startsWith("image/")) {
            throw new IllegalArgumentException("Security Alert: Only image files are allowed!");
        }
        return ResponseEntity.ok("Secure File Accepted Successfully!");
    }
}
