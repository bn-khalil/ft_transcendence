package com.ft_transcendence.company_jobs.Controllers;

import com.ft_transcendence.company_jobs.Dtos.CompanyResponseDto;
import com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto;
import com.ft_transcendence.company_jobs.Dtos.InitCompanyDto;
import com.ft_transcendence.company_jobs.Dtos.MemberResponseDto;
import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.mappers.CompanyMapper;
import com.ft_transcendence.company_jobs.services.CompanyService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/companies")
public class CompanyController {

    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
        this.companyService = companyService;
    }

    @GetMapping("/current")
    public ResponseEntity<CompanyResponseDto> getCurrentCompany(UUID userId) {
        Company company = companyService.getCurrentCompany(userId);
        return ResponseEntity.ok(CompanyMapper.toDto(company));
    }
    @PostMapping("/init")
    public ResponseEntity<CompanyResponseDto> initializeCompany(@RequestBody InitCompanyDto dto) {
        UUID uuid;
        uuid = UUID.fromString(dto.authId().trim());
        Company company = companyService.initializeCompany(uuid);
        return ResponseEntity.ok(CompanyMapper.toDto(company));
    }

    @GetMapping("/owner/{ownerId}")
    public ResponseEntity<CompanyResponseDto> getCompanyByOwner(@PathVariable UUID ownerId) {
        Company company = companyService.getCurrentCompany(ownerId);
        return ResponseEntity.ok(CompanyMapper.toDto(company));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CompanyResponseDto> getCompany(@PathVariable UUID id) {
        Company company = companyService.getCompanyById(id);
        if (company == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(CompanyMapper.toDto(company));
    }

    @PostMapping
    public ResponseEntity<CompanyResponseDto> createNewCompany(UUID userId, CompanyUpdateDto companyDto) {
        Company company = companyService.createCompany(companyDto, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(CompanyMapper.toDto(company));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CompanyResponseDto> updateCompany(
            @PathVariable UUID id,
            UUID userId,
            @RequestBody CompanyUpdateDto updateDto) {
        Company company = companyService.updateCompanyProfile(id, updateDto, userId);
        return ResponseEntity.ok(CompanyMapper.toDto(company));
    }

    @PostMapping("/{id}/upload-image")
    public ResponseEntity<Map<String, String>> uploadImage(
            @PathVariable UUID id,
            @RequestParam("file") MultipartFile file) {
        String url = companyService.uploadImage(id, file);
        return ResponseEntity.ok(Map.of("url", url));
    }
}