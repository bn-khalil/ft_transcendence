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
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

@RestController
//rest controller tell spring that this class will handle the restapi request
@RequestMapping("/companies")
//every single endpoint inside this class lives inside the /companies
@CrossOrigin(origins = "*")
public class CompanyController {
    private static final long MAX_LOGO_SIZE = 5 * 1024 * 1024;
    private static final Path UPLOAD_DIRECTORY = Paths.get("uploads").toAbsolutePath().normalize();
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
    public ResponseEntity<Company> createNewCompany(@Valid @RequestBody CompanyUpdateDto companyDto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(companyService.createCompany(companyDto));
    }

    @GetMapping("/{companyId}/members")
    public ResponseEntity<List<Member>> getCompanyMembers(@PathVariable UUID companyId) {
        return ResponseEntity.ok(companyService.getCompanyMembers(companyId));
    }

    @PostMapping("/{companyId}/members/{userId}")
    public ResponseEntity<String> hireEmployee(@PathVariable UUID companyId, @PathVariable UUID userId) {
        companyService.hireEmployee(companyId, userId);
        return ResponseEntity.ok("Employee Hired Successfully!");
    }

    @DeleteMapping("/{companyId}/members/{userId}")
    public ResponseEntity<String> fireEmployee(@PathVariable UUID companyId, @PathVariable UUID userId) {
        companyService.fireEmployee(companyId, userId);
        return ResponseEntity.ok("Employee Removed Successfully!");
    }
    //store the member in database with link each one with its own company and delet it
    @PostMapping("/{id}/upload-logo")
    public ResponseEntity<String> uploadLogo(@PathVariable UUID id, @RequestParam("file") MultipartFile file) {
        try {
            companyService.getCompanyById(id);
            String fileName = storeLogo(file);

            String fileUrl = "http://localhost:9000/api/v1/companies/uploads/" + fileName;

            CompanyUpdateDto updateDto = new CompanyUpdateDto(
                    null, null, fileUrl, null, null, null, null, null, null, null, null, null
            );
            companyService.updateCompanyProfile(id, updateDto);
            return ResponseEntity.ok(fileUrl);
        } catch (IOException e) {
            throw new IllegalStateException("could not store the logo", e);
        }
    }
    @GetMapping("/uploads/{filename:.+}")
    public ResponseEntity<org.springframework.core.io.Resource> serveLogo(@PathVariable String filename) {
        try {
            Path filePath = Paths.get("uploads").toAbsolutePath().normalize().resolve(filename).normalize();
            org.springframework.core.io.Resource resource = new org.springframework.core.io.UrlResource(filePath.toUri());

            if (resource.exists() && resource.isReadable()) {
                String contentType = Files.probeContentType(filePath);
                if (contentType == null) contentType = "image/jpeg"; // Safe fallback

                return ResponseEntity.ok()
                        .contentType(org.springframework.http.MediaType.parseMediaType(contentType))
                        .body(resource);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
    @DeleteMapping("/{id}/upload-logo")
    public ResponseEntity<String> deleteLogo(@PathVariable UUID id) {
        Company company = companyService.getCompanyById(id);
        String currentLogoUrl = company.getLogoUrl();

        if (currentLogoUrl != null && !currentLogoUrl.isBlank()) {
            try {
                String fileName = currentLogoUrl.substring(currentLogoUrl.lastIndexOf("/") + 1);
                Path filePath = UPLOAD_DIRECTORY.resolve(fileName).normalize();
                Files.deleteIfExists(filePath);
            } catch (IOException e) {
                System.err.println("Could not delete old logo file: " + e.getMessage());
            }
        }

        CompanyUpdateDto updateDto = new CompanyUpdateDto(
                null, null, "", null, null, null, null, null, null, null, null, null
        );
        companyService.updateCompanyProfile(id, updateDto);

        return ResponseEntity.ok("Logo removed successfully");
    }

    private String storeLogo(MultipartFile file) throws IOException {
        if (file.isEmpty() || file.getSize() > MAX_LOGO_SIZE || !isImage(file)) {
            throw new IllegalArgumentException("logo must be a valid image smaller than 5 mb");
        }
        Files.createDirectories(UPLOAD_DIRECTORY);
        String fileName = UUID.randomUUID() + imageExtension(file.getContentType());
        Files.copy(file.getInputStream(), UPLOAD_DIRECTORY.resolve(fileName));
        return fileName;
    }

    private boolean isImage(MultipartFile file) throws IOException {
        try (var input = file.getInputStream()) {
            BufferedImage image = ImageIO.read(input);
            return image != null;
        }
    }

    private String imageExtension(String contentType) {
        return switch (contentType) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/gif" -> ".gif";
            default -> throw new IllegalArgumentException("logo must be a jpeg, png, or gif image");
        };
    }
}