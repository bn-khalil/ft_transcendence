package com.ft_transcendence.company_jobs.services.Impl;

import com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto;
import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.Exceptions.NotFoundException;
import com.ft_transcendence.company_jobs.repositories.CompanyRepository;
import com.ft_transcendence.company_jobs.services.CompanyService;
import io.minio.GetObjectArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.awt.image.BufferedImage;

@Service
public class CompanyServiceImpl implements CompanyService {

    private final CompanyRepository companyRepository;
    private final MinioClient minioClient;

    @Value("${minio.bucket-name}") private String bucketName;

    public CompanyServiceImpl(CompanyRepository companyRepository, MinioClient minioClient) {
        this.companyRepository = companyRepository;
        this.minioClient = minioClient;
    }

    @Override
    public Company getCompanyById(UUID id) {
        return companyRepository.findById(id).orElse(null);
    }

    @Override
    public Company initializeCompany(UUID ownerId) {
        if (ownerId != null) {
            Optional<Company> existing = companyRepository.findFirstByOwnerId(ownerId);
            if (existing.isPresent()) {
                return existing.get();
            }
        }

        Company company = new Company();
        company.setOwnerId(ownerId);
        company.setName("");
        company.setDescription("");
        company.setLogoUrl("");
        company.setUrl("");
        company.setBio("");
        company.setIndustry("");
        company.setPhotoUrls(new ArrayList<>());
        company.setSocialLinks(new ArrayList<>());
        company.setComplete(false);
        return companyRepository.save(company);
    }

    @Override
    @Transactional
    public Company updateCompanyProfile(UUID id, CompanyUpdateDto dto) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Company not found"));
        company.setName(dto.name());
        company.setDescription(dto.description());
        company.setLogoUrl(dto.logoUrl());
        company.setUrl(dto.url());
        company.setBio(dto.bio());
        company.setIndustry(dto.industry());
        company.setEmployees(dto.employees());
        company.setFoundedDate(dto.foundedDate());
        company.setPhotoUrls(dto.photoUrls() != null ? new ArrayList<>(dto.photoUrls()) : new ArrayList<>());
        company.setSocialLinks(dto.socialLinks() != null ? new ArrayList<>(dto.socialLinks()) : new ArrayList<>());
        company.setComplete(true);
        return companyRepository.save(company);
    }

    @Override
    public String uploadImage(UUID companyId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Cannot upload an empty or null file");
        }
        if (file.getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException("Image must be 5 MB or smaller");
        }
        if (!List.of("image/jpeg", "image/png").contains(file.getContentType())) {
            throw new IllegalArgumentException("Only JPEG and PNG images are allowed");
        }
        try {
            BufferedImage image = ImageIO.read(file.getInputStream());
            if (image == null) {
                throw new IllegalArgumentException("Uploaded file is not a valid image");
            }
            String extension = "image/png".equals(file.getContentType()) ? ".png" : ".jpg";
            String objectKey = "company-images/" + companyId + "/" + UUID.randomUUID() + extension;

            minioClient.putObject(PutObjectArgs.builder()
                    .bucket(bucketName).object(objectKey)
                    .stream(file.getInputStream(), file.getSize(), -1L)
                    .contentType(file.getContentType()).build());

            return objectKey.substring(objectKey.lastIndexOf('/') + 1);
        } catch (Exception e) {
            throw new RuntimeException("Upload failed: " + e.getMessage());
        }
    }

    @Override
    public Company getCurrentCompany(UUID ownerId) {
        if (ownerId != null) {
            return companyRepository.findFirstByOwnerId(ownerId)
                    .orElseGet(() -> initializeCompany(ownerId));
        }

        return null;
    }

    @Override
    public byte[] getImage(UUID companyId, String filename) {
        if (!filename.matches("[a-f0-9-]{36}\\.(png|jpg)")) {
            throw new IllegalArgumentException("Invalid image filename");
        }
        String objectKey = "company-images/" + companyId + "/" + filename;
        try (var stream = minioClient.getObject(GetObjectArgs.builder()
                .bucket(bucketName).object(objectKey).build())) {
            return stream.readAllBytes();
        } catch (Exception e) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.NOT_FOUND, "Image not found", e);
        }
    }
}
