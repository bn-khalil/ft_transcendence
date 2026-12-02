package com.ft_transcendence.company_jobs.services.Impl;

import com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto;
import com.ft_transcendence.company_jobs.Dtos.CompanyResponseDto;
import com.ft_transcendence.company_jobs.Dtos.ResponsePage;
import com.ft_transcendence.company_jobs.Entities.Application;
import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.Exceptions.NotFoundException;
import com.ft_transcendence.company_jobs.mappers.CompanyMapper;
import com.ft_transcendence.company_jobs.repositories.CompanyRepository;
import com.ft_transcendence.company_jobs.repositories.OfferRepository;
import com.ft_transcendence.company_jobs.services.CompanyService;
import com.ft_transcendence.company_jobs.services.ResumeService;
import io.minio.GetObjectArgs;
import io.minio.ListObjectsArgs;
import io.minio.PutObjectArgs;
import io.minio.RemoveObjectArgs;
import io.minio.MinioClient;
import io.minio.errors.ErrorResponseException;
import com.ft_transcendence.company_jobs.Exceptions.CompanyStorageException;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.util.ArrayList;
import java.util.Optional;
import java.util.UUID;

@Service
public class CompanyServiceImpl implements CompanyService {

    private final CompanyRepository companyRepository;
    private final OfferRepository offerRepository;
    private final MinioClient minioClient;
    private final ResumeService resumeService;

    @Value("${minio.bucket-name}") 
    private String bucketName;

    public CompanyServiceImpl(CompanyRepository companyRepository, OfferRepository offerRepository,
                              MinioClient minioClient, ResumeService resumeService) {
        this.companyRepository = companyRepository;
        this.offerRepository = offerRepository;
        this.minioClient = minioClient;
        this.resumeService = resumeService;
    }

    @Override
    public Company getCompanyById(UUID id) {
        return companyRepository.findById(id).orElse(null);
    }

    @Override
    public ResponsePage<CompanyResponseDto> getAllCompleteCompanies(String name, Pageable pageable) {
        Page<Company> companies = companyRepository.findAllComplete(name, pageable);

        return new ResponsePage<>(
                companies.map(CompanyMapper::toDto).getContent(),
                companies.getNumber(),
                companies.getTotalPages(),
                companies.getTotalElements(),
                companies.getSize(),
                companies.hasNext(),
                companies.hasPrevious()
        );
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
        try {
            return companyRepository.save(company);
        } catch (DataIntegrityViolationException exception) {
            return companyRepository.findFirstByOwnerId(ownerId).orElseThrow(() -> exception);
        }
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
    @Transactional
    public String uploadImage(UUID companyId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Cannot upload an empty or null file");
        }
        if (file.getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException("Image must be 5 MB or smaller");
        }
        String contentType = file.getContentType();
        if (!"image/jpeg".equals(contentType) && !"image/png".equals(contentType)) {
            throw new IllegalArgumentException("Only JPEG and PNG images are allowed");
        }
        try (var imageStream = file.getInputStream(); var uploadStream = file.getInputStream()) {
            if (ImageIO.read(imageStream) == null) {
                throw new IllegalArgumentException("Uploaded file is not a valid image");
            }
            String filename = UUID.randomUUID() + ("image/png".equals(contentType) ? ".png" : ".jpg");

            companyRepository.findByIdForUpdate(companyId)
                    .orElseThrow(() -> new NotFoundException("Company not found"));
            minioClient.putObject(PutObjectArgs.builder()
                    .bucket(bucketName).object(imagePrefix(companyId) + filename)
                    .stream(uploadStream, file.getSize(), -1L)
                    .contentType(contentType).build());

            return filename;
        } catch (IllegalArgumentException | NotFoundException e) {
            throw e;
        } catch (Exception e) {
            throw new CompanyStorageException(e);
        }
    }

    @Override
    public Company getCurrentCompany(UUID ownerId) {
        return ownerId == null ? null : initializeCompany(ownerId);
    }

    @Override
    public byte[] getImage(UUID companyId, String filename) {
        try (var stream = minioClient.getObject(GetObjectArgs.builder()
                .bucket(bucketName).object(imagePrefix(companyId) + filename).build())) {
            return stream.readAllBytes();
        } catch (ErrorResponseException e) {
            if ("NoSuchKey".equals(e.errorResponse().code())) {
                throw new NotFoundException("Image not found");
            }
            throw new CompanyStorageException(e);
        } catch (Exception e) {
            throw new CompanyStorageException(e);
        }
    }

    @Override
    @Transactional
    public void deleteCompany(UUID id) {
        Company company = companyRepository.findByIdForUpdate(id).orElse(null);
        if (company == null) {
            return;
        }
        var offers = offerRepository.findAll((root, query, cb) -> cb.equal(root.get("company").get("id"), id));
        var resumeKeys = offers.stream()
                .flatMap(offer -> offer.getApplications().stream())
                .map(Application::getResumeStoragePath)
                .toList();

        offerRepository.deleteAll(offers);
        companyRepository.delete(company);
        companyRepository.flush();
        deleteCompanyImages(id);
        resumeKeys.forEach(resumeService::deleteFile);
    }

    private String imagePrefix(UUID companyId) {
        return "company-images/" + companyId + "/";
    }

    private void deleteCompanyImages(UUID companyId) {
        try {
            var objects = minioClient.listObjects(ListObjectsArgs.builder()
                    .bucket(bucketName).prefix(imagePrefix(companyId)).recursive(true).build());
            for (var object : objects) {
                minioClient.removeObject(RemoveObjectArgs.builder()
                        .bucket(bucketName).object(object.get().objectName()).build());
            }
        } catch (ErrorResponseException e) {
            if (!"NoSuchBucket".equals(e.errorResponse().code())) {
                throw new CompanyStorageException(e);
            }
        } catch (Exception e) {
            throw new CompanyStorageException(e);
        }
    }
}
