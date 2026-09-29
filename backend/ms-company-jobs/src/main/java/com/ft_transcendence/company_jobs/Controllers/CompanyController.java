package com.ft_transcendence.company_jobs.Controllers;

import com.ft_transcendence.company_jobs.Dtos.CompanyResponseDto;
import com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto;
import com.ft_transcendence.company_jobs.Dtos.MemberResponseDto;
import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.mappers.CompanyMapper;
import com.ft_transcendence.company_jobs.services.CompanyService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/companies")
public class CompanyController {

    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
        this.companyService = companyService;
    }

    @GetMapping("/current")
    public ResponseEntity<CompanyResponseDto> getCurrentCompany(
            @RequestHeader(name = "X-User-Id", required = false) UUID userId) {
        Company company = companyService.getCurrentCompany(userId);
        if (company == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(CompanyMapper.toDto(company));
    }

    public record InitCompanyDto(String authId) {}

    @PostMapping("/init")
    public ResponseEntity<CompanyResponseDto> initializeCompany(@RequestBody(required = false) InitCompanyDto dto) {
        UUID uuid;
        uuid = UUID.fromString(dto.authId().trim());
        Company company = companyService.initializeCompany(uuid);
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
    public ResponseEntity<CompanyResponseDto> createNewCompany(
            @RequestHeader(name = "X-User-Id", required = false) UUID userId,
            @RequestBody CompanyUpdateDto companyDto) {
        Company company = companyService.createCompany(companyDto, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(CompanyMapper.toDto(company));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CompanyResponseDto> updateCompany(
            @PathVariable UUID id,
            @RequestHeader(name = "X-User-Id", required = false) UUID userId,
            @RequestBody CompanyUpdateDto updateDto) {
        Company company = companyService.updateCompanyProfile(id, updateDto, userId);
        return ResponseEntity.ok(CompanyMapper.toDto(company));
    }

    @PostMapping("/{id}/upload-logo")
    public ResponseEntity<String> uploadLogo(@PathVariable UUID id, @RequestParam MultipartFile file) {
        return ResponseEntity.ok(companyService.uploadCompanyLogo(id, file));
    }

    @GetMapping("/{companyId}/members")
    public ResponseEntity<List<MemberResponseDto>> getCompanyMembers(@PathVariable UUID companyId) {
        List<MemberResponseDto> members = companyService.getCompanyMembers(companyId)
                .stream()
                .map(CompanyMapper::toMemberDto)
                .toList();
        return ResponseEntity.ok(members);
    }

    @PostMapping("/{companyId}/members/{userId}")
    public ResponseEntity<Void> hireEmployee(@PathVariable UUID companyId, @PathVariable UUID userId) {
        companyService.hireEmployee(companyId, userId);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @DeleteMapping("/{companyId}/members/{userId}")
    public ResponseEntity<Void> fireEmployee(@PathVariable UUID companyId, @PathVariable UUID userId) {
        companyService.fireEmployee(companyId, userId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/upload-photo")
    public ResponseEntity<String> uploadPhoto(@PathVariable UUID id, @RequestParam MultipartFile file) {
        return ResponseEntity.ok(companyService.uploadCompanyPhoto(id, file));
    }
}