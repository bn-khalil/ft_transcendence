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

    @Override
    @Transactional(readOnly = true)
    public Company getCompanyById(UUID id) {
        return companyRepository.findById(id).orElseThrow(
                () -> new NotFoundException("Company not found with ID: " + id));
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
        if (updateDto.companyTeam() != null)
            existingCompany.setCompanyTeam(updateDto.companyTeam());
        if (updateDto.industry() != null)
            existingCompany.setIndustry(updateDto.industry());
        if (updateDto.employees() != null)
            existingCompany.setEmployees(updateDto.employees());
        if (updateDto.foundedDate() != null)
            existingCompany.setFoundedDate(updateDto.foundedDate());
        existingCompany.setSocialLinks(replaceList(existingCompany.getSocialLinks(), updateDto.socialLinks()));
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
    public void hireEmployee(UUID companyId, UUID userId) {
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
    public void fireEmployee(UUID companyId, UUID userId) {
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

            String logoUrl = minioClient.getPresignedObjectUrl(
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

            String photoUrl = minioClient.getPresignedObjectUrl(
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
        return switch (contentType) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/gif" -> ".gif";
            case "image/webp" -> ".webp";
            default -> throw new IllegalArgumentException("logo must be a jpeg, png, gif, or webp image");
        };
    }

    private void ensureBucketExists() throws Exception {
        if (!minioClient.bucketExists(BucketExistsArgs.builder().bucket(bucketName).build())) {
            minioClient.makeBucket(MakeBucketArgs.builder().bucket(bucketName).build());
        }
    }

}
