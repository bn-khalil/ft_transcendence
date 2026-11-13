package com.ft_transcendence.company_jobs.Controllers;
import com.ft_transcendence.company_jobs.Dtos.*;
import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.Exceptions.NotFoundException;
import com.ft_transcendence.company_jobs.mappers.CompanyMapper;
import com.ft_transcendence.company_jobs.services.CompanyService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.http.MediaType;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.UUID;

@RestController
@RequestMapping("/companies")
public class CompanyController {

    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
        this.companyService = companyService;
    }

    @PostMapping("/init")
    public CompanyResponseDto initializeCompany(@RequestBody InitCompanyDto dto) {
        Company company = companyService.initializeCompany(UUID.fromString(dto.authId().trim()));
        return CompanyMapper.toDto(company);
    }

    @GetMapping("/owner/{ownerId}")
    public CompanyResponseDto getCompanyByOwner(@PathVariable UUID ownerId) {
        Company company = companyService.getCurrentCompany(ownerId);
        return CompanyMapper.toDto(company);
    }

    @GetMapping
    public ResponsePage<CompanyResponseDto> getCompanies(
            @RequestParam(defaultValue = "") String name,
            @PageableDefault(size = 10) Pageable pageable) {
        return companyService.getAllCompleteCompanies(name.trim(), pageable);
    }

    @GetMapping("/{id}")
    public CompanyResponseDto getCompany(@PathVariable UUID id) {
        Company company = companyService.getCompanyById(id);

        if (company == null) {
            throw new NotFoundException("Company not found");
        }
        return CompanyMapper.toDto(company);
    }
    @PutMapping("/{id}")
    public CompanyResponseDto updateCompany(@PathVariable UUID id, @Valid @RequestBody CompanyUpdateDto dto) {
        return CompanyMapper.toDto(companyService.updateCompanyProfile(id, dto));
    }


    @PostMapping("/{id}/upload-image")
    public ImageUploadResponseDto uploadImage(@PathVariable UUID id, @RequestParam("file") MultipartFile file) {

        String filename = companyService.uploadImage(id, file);
        String url = ServletUriComponentsBuilder.fromCurrentRequest().path("/{filename}").buildAndExpand(filename).toUriString();

        return new ImageUploadResponseDto(url);
    }

    @GetMapping("/{id}/upload-image/{filename}")
    public ResponseEntity<byte[]> getImage(@PathVariable UUID id, @PathVariable String filename) {
        byte[] image = companyService.getImage(id, filename);
        var type = filename.endsWith(".png")? MediaType.IMAGE_PNG : MediaType.IMAGE_JPEG;
        return ResponseEntity.ok().contentType(type).body(image);
    }
    @DeleteMapping("/{id}/upload-image/{filename}")
    public ResponseEntity<Void> deleteImage(@PathVariable UUID id, @PathVariable String filename) {
        companyService.deleteImage(id, filename);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCompany(@PathVariable UUID id) {
        companyService.deleteCompany(id);
        return ResponseEntity.noContent().build();
    }
}
