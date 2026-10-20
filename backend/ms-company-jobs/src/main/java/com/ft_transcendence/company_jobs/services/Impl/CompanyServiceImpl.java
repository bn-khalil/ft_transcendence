package com.ft_transcendence.company_jobs.services.Impl;

import com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto;
import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.Exceptions.NotFoundException;
import com.ft_transcendence.company_jobs.repositories.CompanyRepository;
import com.ft_transcendence.company_jobs.services.CompanyService;
import io.minio.GetObjectArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import io.minio.RemoveObjectArgs;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.util.ArrayList;
import java.net.URI;
import java.util.HashSet;
import java.util.Set;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.awt.image.BufferedImage;

@Service
public class CompanyServiceImpl implements CompanyService {

    private static final Logger log = LoggerFactory.getLogger(CompanyServiceImpl.class);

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
        Set<String> removedImages = new HashSet<>();
        if (company.getPhotoUrls() != null) {
            for (String url : company.getPhotoUrls()) {
                String key = getImageKey(company.getId(), url);
                if (key != null) removedImages.add(key);
            }
        }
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
        Company saved = companyRepository.save(company);

        // Keep any image still used by another photo slot or the company logo.
        for (String url : saved.getPhotoUrls()) {
            removedImages.remove(getImageKey(saved.getId(), url));
        }
        removedImages.remove(getImageKey(saved.getId(), saved.getLogoUrl()));
        deleteImagesAfterSave(removedImages);
        return saved;
    }

    private void deleteImagesAfterSave(Set<String> imageKeys) {
        if (imageKeys.isEmpty()) return;

        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                for (String key : imageKeys) {
                    try {
                        minioClient.removeObject(RemoveObjectArgs.builder()
                                .bucket(bucketName).object(key).build());
                    } catch (Exception e) {
                        // The profile has already been saved, so report cleanup errors in the logs.
                        log.warn("Could not delete removed company image {}", key, e);
                    }
                }
            }
        });
    }

    private String getImageKey(UUID companyId, String url) {
        if (companyId == null || url == null || url.isBlank()) return null;
        try {
            String path = URI.create(url).getPath();
            String prefix = "/companies/" + companyId + "/upload-image/";
            int start = path == null ? -1 : path.lastIndexOf(prefix);
            if (start < 0) return null;
            String filename = path.substring(start + prefix.length());
            if (!filename.matches("[a-f0-9-]{36}\\.(png|jpg)")) return null;
            return "company-images/" + companyId + "/" + filename;
        } catch (IllegalArgumentException e) {
            return null;
        }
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
