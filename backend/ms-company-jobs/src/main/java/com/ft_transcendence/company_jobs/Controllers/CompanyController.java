package com.ft_transcendence.company_jobs.Controllers;

import com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto;
import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.Entities.Member;
import com.ft_transcendence.company_jobs.services.CompanyService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
// import org.springframework.web.bind.annotation.CrossOrigin;
// import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
// import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
// import org.springframework.web.multipart.MultipartFile;
// import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

// import java.io.IOException;
// import java.nio.file.Files;
// import java.nio.file.Path;
// import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

@RestController
// rest controller tell spring that this class will handle the restapi request
// @RequestMapping("/companies")
// @CrossOrigin(origins = "*")
public class CompanyController {
    // private static final Path UPLOAD_DIRECTORY = Paths.get("uploads").toAbsolutePath().normalize();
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
    public ResponseEntity<Company> createNewCompany(
            @Valid @RequestBody CompanyUpdateDto companyDto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(companyService.createCompany(companyDto));
    }

    @GetMapping("/companies/{companyId}/members")
    public ResponseEntity<List<Member>> getCompanyMembers(@PathVariable UUID companyId) {
        return ResponseEntity.ok(companyService.getCompanyMembers(companyId));
    }

    // @PostMapping("/companies/{companyId}/members/{userId}")
    // public ResponseEntity<String> hireEmployee(
    //         @PathVariable UUID companyId,
    //         @PathVariable UUID userId) {
    //     companyService.hireEmployee(companyId, userId);
    //     return ResponseEntity.ok("Employee Hired Successfully!");
    // }

    // @DeleteMapping("/companies/{companyId}/members/{userId}")
    // public ResponseEntity<String> fireEmployee(
    //         @PathVariable UUID companyId,
    //         @PathVariable UUID userId) {
    //     companyService.fireEmployee(companyId, userId);
    //     return ResponseEntity.ok("Employee Removed Successfully!");
    // }

    // store the member in database with link each one with its own company and
    // delet it

    // @PostMapping("/companies/{id}/upload-logo")
    // public ResponseEntity<String> uploadLogo(
    //         @PathVariable UUID id,
    //         @RequestParam("file") MultipartFile file) {
    //     try {
    //         companyService.getCompanyById(id);
    //         String fileName = storeLogo(file);
    //         // generates the url based on the current request environment
    //         String fileUrl = ServletUriComponentsBuilder.fromCurrentContextPath()
    //                 .path("/uploads/")
    //                 .path(fileName)
    //                 .toUriString();
    //         CompanyUpdateDto updateDto = new CompanyUpdateDto(
    //                 null, null, fileUrl, null, null, null, null, null, null, null);
    //         companyService.updateCompanyProfile(id, updateDto);
    //         return ResponseEntity.ok(fileUrl);
    //     } catch (IOException e) {
    //         throw new IllegalStateException("could not store the logo", e);
    //     }
    // }

    // @DeleteMapping("/companies/{id}/upload-logo")
    // public ResponseEntity<String> deleteLogo(@PathVariable UUID id) {
    //     Company company = companyService.getCompanyById(id);
    //     String currentLogoUrl = company.getLogoUrl();
    //     if (currentLogoUrl != null && !currentLogoUrl.isBlank()) {
    //         try {
    //             String fileName = currentLogoUrl.substring(currentLogoUrl.lastIndexOf("/") + 1);
    //             Path filePath = UPLOAD_DIRECTORY.resolve(fileName).normalize();
    //             Files.deleteIfExists(filePath);
    //         } catch (IOException e) {
    //             System.err.println("Could not delete old logo file: " + e.getMessage());
    //         }
    //     }
    //     CompanyUpdateDto updateDto = new CompanyUpdateDto(null, null, "", null, null, null, null, null, null, null);
    //     companyService.updateCompanyProfile(id, updateDto);
    //     return ResponseEntity.ok("Logo removed successfully");
    // }

    // private String storeLogo(MultipartFile file) throws IOException {
    //     Files.createDirectories(UPLOAD_DIRECTORY);
    //     String fileName = UUID.randomUUID() + imageExtension(file.getContentType());
    //     Files.copy(file.getInputStream(), UPLOAD_DIRECTORY.resolve(fileName));
    //     return fileName;
    // }

    // private String imageExtension(String contentType) {
    //     return switch (contentType) {
    //         case "image/jpeg" -> ".jpg";
    //         case "image/png" -> ".png";
    //         case "image/gif" -> ".gif";
    //         default -> throw new IllegalArgumentException("logo must be a jpeg, png, or gif image");
    //     };
    // }
}
