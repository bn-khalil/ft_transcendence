package com.ft_transcendence.company_jobs.Controllers;

@org.springframework.web.bind.annotation.RestController
//rest controller tell spring that this class will handle the restapi request
//@org.springframework.web.bind.annotation.RequestMapping("/companies")
@org.springframework.web.bind.annotation.CrossOrigin(origins = "*")
public class CompanyController {
//    private static final long MAX_LOGO_SIZE = 10 * 1024 * 1024;
    private static final java.nio.file.Path UPLOAD_DIRECTORY = java.nio.file.Paths.get("uploads").toAbsolutePath().normalize();
    private final com.ft_transcendence.company_jobs.services.CompanyService companyService;

    public CompanyController(com.ft_transcendence.company_jobs.services.CompanyService companyService) {
        this.companyService = companyService;
    }

    @org.springframework.web.bind.annotation.GetMapping("/companies/{id}")
    public org.springframework.http.ResponseEntity<com.ft_transcendence.company_jobs.Entities.Company> getCompany(
            @org.springframework.web.bind.annotation.PathVariable java.util.UUID id) {
        return org.springframework.http.ResponseEntity.ok(companyService.getCompanyById(id));
    }

    @org.springframework.web.bind.annotation.PutMapping("/companies/{id}")
    public org.springframework.http.ResponseEntity<com.ft_transcendence.company_jobs.Entities.Company> updateCompany(
            @org.springframework.web.bind.annotation.PathVariable java.util.UUID id,
            @jakarta.validation.Valid @org.springframework.web.bind.annotation.RequestBody com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto updateDto) {
        return org.springframework.http.ResponseEntity.ok(companyService.updateCompanyProfile(id, updateDto));
    }

    @org.springframework.web.bind.annotation.PostMapping("/companies")
    public org.springframework.http.ResponseEntity<com.ft_transcendence.company_jobs.Entities.Company> createNewCompany(
            @jakarta.validation.Valid @org.springframework.web.bind.annotation.RequestBody com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto companyDto) {
        return org.springframework.http.ResponseEntity.status(org.springframework.http.HttpStatus.CREATED).body(companyService.createCompany(companyDto));
    }

    @org.springframework.web.bind.annotation.GetMapping("/companies/{companyId}/members")
    public org.springframework.http.ResponseEntity<java.util.List<com.ft_transcendence.company_jobs.Entities.Member>> getCompanyMembers(
            @org.springframework.web.bind.annotation.PathVariable java.util.UUID companyId) {
        return org.springframework.http.ResponseEntity.ok(companyService.getCompanyMembers(companyId));
    }

    @org.springframework.web.bind.annotation.PostMapping("/companies/{companyId}/members/{userId}")
    public org.springframework.http.ResponseEntity<String> hireEmployee(
            @org.springframework.web.bind.annotation.PathVariable java.util.UUID companyId,
            @org.springframework.web.bind.annotation.PathVariable java.util.UUID userId) {
        companyService.hireEmployee(companyId, userId);
        return org.springframework.http.ResponseEntity.ok("Employee Hired Successfully!");
    }

    @org.springframework.web.bind.annotation.DeleteMapping("/companies/{companyId}/members/{userId}")
    public org.springframework.http.ResponseEntity<String> fireEmployee(
            @org.springframework.web.bind.annotation.PathVariable java.util.UUID companyId,
            @org.springframework.web.bind.annotation.PathVariable java.util.UUID userId) {
        companyService.fireEmployee(companyId, userId);
        return org.springframework.http.ResponseEntity.ok("Employee Removed Successfully!");
    }






    //===================================================================================================================================================================================================================================





    //store the member in database with link each one with its own company and delet it
    @org.springframework.web.bind.annotation.PostMapping("/companies/{id}/upload-logo")
    public org.springframework.http.ResponseEntity<String> uploadLogo(
            @org.springframework.web.bind.annotation.PathVariable java.util.UUID id,
            @org.springframework.web.bind.annotation.RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        try {
            companyService.getCompanyById(id);
            String fileName = storeLogo(file);

<<<<<<< HEAD
            String fileUrl = "http://localhost:9000/api/v1/companies/uploads/" + fileName;
=======
            //generates the url based on the current request environment
            String fileUrl = org.springframework.web.servlet.support.ServletUriComponentsBuilder.fromCurrentContextPath()
                    .path("/uploads/")
                    .path(fileName)
                    .toUriString();
>>>>>>> c82538f34c6204a894dcd0ef8f4ebbc9d646709b

            com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto updateDto = new com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto(
                    null, null, fileUrl, null, null, null, null, null, null, null, null, null
            );
            companyService.updateCompanyProfile(id, updateDto);
            return org.springframework.http.ResponseEntity.ok(fileUrl);
        } catch (java.io.IOException e) {
            throw new IllegalStateException("could not store the logo", e);
        }
    }
    @GetMapping("/uploads/{filename:.+}")
    public ResponseEntity<org.springframework.core.io.Resource> serveLogo(@PathVariable String filename) {
        try {
            Path filePath = Paths.get("uploads").toAbsolutePath().normalize().resolve(filename).normalize();
            org.springframework.core.io.Resource resource = new org.springframework.core.io.UrlResource(filePath.toUri());

<<<<<<< HEAD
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
=======
    @org.springframework.web.bind.annotation.DeleteMapping("/companies/{id}/upload-logo")
    public org.springframework.http.ResponseEntity<String> deleteLogo(
            @org.springframework.web.bind.annotation.PathVariable java.util.UUID id) {
        com.ft_transcendence.company_jobs.Entities.Company company = companyService.getCompanyById(id);
>>>>>>> c82538f34c6204a894dcd0ef8f4ebbc9d646709b
        String currentLogoUrl = company.getLogoUrl();

        if (currentLogoUrl != null && !currentLogoUrl.isBlank()) {
            try {
                String fileName = currentLogoUrl.substring(currentLogoUrl.lastIndexOf("/") + 1);
                java.nio.file.Path filePath = UPLOAD_DIRECTORY.resolve(fileName).normalize();
                java.nio.file.Files.deleteIfExists(filePath);
            } catch (java.io.IOException e) {
                System.err.println("Could not delete old logo file: " + e.getMessage());
            }
        }

        com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto updateDto = new com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto(
                null, null, "", null, null, null, null, null, null, null, null, null
        );
        companyService.updateCompanyProfile(id, updateDto);

        return org.springframework.http.ResponseEntity.ok("Logo removed successfully");
    }

    private String storeLogo(org.springframework.web.multipart.MultipartFile file) throws java.io.IOException {
//        if (file.isEmpty() || file.getSize() > MAX_LOGO_SIZE || !isImage(file)) {
//            throw new IllegalArgumentException("logo must be a valid image smaller than 5 mb");
//        }
        java.nio.file.Files.createDirectories(UPLOAD_DIRECTORY);
        String fileName = java.util.UUID.randomUUID() + imageExtension(file.getContentType());
        java.nio.file.Files.copy(file.getInputStream(), UPLOAD_DIRECTORY.resolve(fileName));
        return fileName;
    }

    private boolean isImage(org.springframework.web.multipart.MultipartFile file) throws java.io.IOException {
        try (var input = file.getInputStream()) {
            java.awt.image.BufferedImage image = javax.imageio.ImageIO.read(input);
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