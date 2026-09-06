package com.ft_transcendence.company_jobs.services.Impl;

import com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto;
import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.Entities.Member;
import com.ft_transcendence.company_jobs.Exceptions.NotFoundException;
import com.ft_transcendence.company_jobs.Exceptions.StorageException;
import com.ft_transcendence.company_jobs.repositories.CompanyRepository;
import com.ft_transcendence.company_jobs.repositories.MemberRepository;
import com.ft_transcendence.company_jobs.services.CompanyService;
import io.minio.BucketExistsArgs;
import io.minio.GetPresignedObjectUrlArgs;
import io.minio.Http;
import io.minio.MakeBucketArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;


@Service
@RequiredArgsConstructor
public class CompanyServiceImpl implements CompanyService {
    private final CompanyRepository companyRepository;
    private final MemberRepository memberRepository;
    private final MinioClient minioClient;

    @Value("${minio.bucket-name}")
    private String bucketName;

    @Value("${minio.public-url}")
    private String publicUrl;

    @Value("${minio.access-key}")
    private String minioAccessKey;

    @Value("${minio.secret-key}")
    private String minioSecretKey;

    @Override
    @Transactional(readOnly = true)
    public Company getCompanyById(UUID id) {
        return companyRepository.findById(id).orElseThrow(
                () -> new NotFoundException("Company not found with ID: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public Company getCurrentCompany() {
        return companyRepository.findAll().stream().findFirst()
                .orElseThrow(() -> new NotFoundException("No company has been created yet"));
    }

    @Override
    @Transactional
    public Company createDraftCompany() {
        Company company = new Company();
        company.setName("");
        company.setDescription("");
        company.setLogoUrl("");
        company.setBio("");
        company.setUrl("");
        company.setCompanyOffers("");
        company.setCompanyTeam("");
        company.setCompanyContact("");
        company.setIndustry("");
        company.setEmployees("");
        company.setFoundedDate("");
        company.setSocialLinks(new ArrayList<>());
        company.setPhotoUrls(new ArrayList<>());
        return companyRepository.save(company);
    }

    @Override
    @Transactional
    public Company updateCompanyProfile(UUID id, CompanyUpdateDto updateDto) {
        return companyRepository.save(applyProfileChanges(getCompanyById(id), updateDto));
    }

    @Override
    @Transactional
    public Company createCompany(CompanyUpdateDto companyDto) {
        if (companyDto.name() == null || companyDto.name().isBlank()) {
            throw new IllegalArgumentException("company name is required");
        }
        return companyRepository.save(applyProfileChanges(new Company(), companyDto));
    }
    private Company applyProfileChanges(Company existingCompany, CompanyUpdateDto updateDto) {
        if (updateDto.name() != null)
            existingCompany.setName(updateDto.name());
        if (updateDto.description() != null)
            existingCompany.setDescription(updateDto.description());
        if (updateDto.logoUrl() != null)
            existingCompany.setLogoUrl(updateDto.logoUrl());
        if (updateDto.bio() != null)
            existingCompany.setBio(updateDto.bio());
        if (updateDto.url() != null)
            existingCompany.setUrl(updateDto.url());
        if (updateDto.companyOffers() != null)
            existingCompany.setCompanyOffers(updateDto.companyOffers());
        if (updateDto.companyTeam() != null)
            existingCompany.setCompanyTeam(updateDto.companyTeam());
        if (updateDto.companyContact() != null)
            existingCompany.setCompanyContact(updateDto.companyContact());
        if (updateDto.industry() != null)
            existingCompany.setIndustry(updateDto.industry());
        if (updateDto.employees() != null)
            existingCompany.setEmployees(updateDto.employees());
        if (updateDto.foundedDate() != null)
            existingCompany.setFoundedDate(updateDto.foundedDate());
        existingCompany.setSocialLinks(replaceList(existingCompany.getSocialLinks(), updateDto.socialLinks()));
        existingCompany.setPhotoUrls(replaceList(existingCompany.getPhotoUrls(), updateDto.photoUrls()));
        return existingCompany;
    }

    private List<String> replaceList(List<String> currentValues, List<String> newValues) {
        if (newValues == null) {
            return currentValues;
        }
        if (currentValues == null) {
            return new ArrayList<>(newValues);
        }
        currentValues.clear();
        currentValues.addAll(newValues);
        return currentValues;
    }

    @Override
    @Transactional
    public Company createCompany(Company company) {
        return companyRepository.save(company);
    }

    @Override
    @Transactional
    public void hireEmployee(UUID companyId, Long userId) {
        Company company = getCompanyById(companyId);

        if (memberRepository.findByCompanyIdAndUserId(companyId, userId).isPresent()) {
            throw new IllegalArgumentException("User is already a member of this company");
        }

        Member newMember = new Member();
        newMember.setCompany(company);
        newMember.setUserId(userId);
        memberRepository.save(newMember);
    }

    @Override
    @Transactional
    public void fireEmployee(UUID companyId, Long userId) {
        Member member = memberRepository.findByCompanyIdAndUserId(companyId, userId).orElseThrow(() -> new NotFoundException("Employee not found in this company"));
        memberRepository.delete(member);
    }

    @Override
    @Transactional
    public String uploadCompanyLogo(UUID companyId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Cannot upload an empty or null file");
        }

        Company company = getCompanyById(companyId);
        String extension = imageExtension(file.getContentType());
        String objectKey = "company-logos/" + companyId + "/" + UUID.randomUUID() + extension;

        try {
            ensureBucketExists();
            minioClient.putObject(
                    PutObjectArgs.builder()
                            .bucket(bucketName)
                            .object(objectKey)
                            .stream(file.getInputStream(), file.getSize(), -1L)
                            .contentType(file.getContentType())
                            .build()
            );

            String logoUrl = publicMinioClient().getPresignedObjectUrl(
                    GetPresignedObjectUrlArgs.builder()
                            .method(Http.Method.GET)
                            .bucket(bucketName)
                            .object(objectKey)
                            .build()
            );

            company.setLogoUrl(logoUrl);
            companyRepository.save(company);
            return logoUrl;
        } catch (Exception e) {
            throw new StorageException("Failed to upload logo to storage: " + e.getMessage());
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<Member> getCompanyMembers(UUID companyId) {
        getCompanyById(companyId);
        return memberRepository.findByCompanyId(companyId);
    }

    @Override
    @Transactional
    public String uploadCompanyPhoto(UUID companyId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Cannot upload an empty or null file");
        }

        String extension = imageExtension(file.getContentType());

        String objectKey = "company-photos/" + companyId + "/" + UUID.randomUUID() + extension;

        try {
            ensureBucketExists();

            minioClient.putObject(
                    PutObjectArgs.builder()
                            .bucket(bucketName)
                            .object(objectKey)
                            .stream(file.getInputStream(), file.getSize(), -1L)
                            .contentType(file.getContentType())
                            .build()
            );

            String photoUrl = publicMinioClient().getPresignedObjectUrl(
                    GetPresignedObjectUrlArgs.builder()
                            .method(Http.Method.GET)
                            .bucket(bucketName)
                            .object(objectKey)
                            .build()
            );

            return photoUrl;

        } catch (Exception e) {
            throw new StorageException("Failed to upload photo to storage: " + e.getMessage());
        }
    }
    private String imageExtension(String contentType) {
        if (contentType == null) {
            throw new IllegalArgumentException("Image content type is required");
        }
        return switch (contentType) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/gif" -> ".gif";
            case "image/webp" -> ".webp";
            case "image/svg+xml" -> ".svg";
            default -> throw new IllegalArgumentException("Logo must be a JPEG, PNG, GIF, WEBP, or SVG image");
        };
    }

    /**
     * Uploads use Docker's internal MinIO hostname, but presigned URLs are consumed by the
     * browser. The hostname is part of the AWS signature, so replacing it after signing makes
     * MinIO reject the request. Sign with the public endpoint from the outset instead.
     */
    private MinioClient publicMinioClient() {
        return MinioClient.builder()
                .endpoint(publicUrl)
                .region("us-east-1")
                .credentials(minioAccessKey, minioSecretKey)
                .build();
    }

    private void ensureBucketExists() throws Exception {
        if (!minioClient.bucketExists(BucketExistsArgs.builder().bucket(bucketName).build())) {
            minioClient.makeBucket(MakeBucketArgs.builder().bucket(bucketName).build());
        }
    }

}
