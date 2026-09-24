package com.ft_transcendence.company_jobs.services.Impl;

import com.ft_transcendence.company_jobs.Dtos.CompanyUpdateDto;
import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.Entities.Member;
import com.ft_transcendence.company_jobs.repositories.CompanyRepository;
import com.ft_transcendence.company_jobs.repositories.MemberRepository;
import com.ft_transcendence.company_jobs.services.CompanyService;
import io.minio.GetPresignedObjectUrlArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import io.minio.Http;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class CompanyServiceImpl implements CompanyService {

    private final CompanyRepository companyRepository;
    private final MemberRepository memberRepository;
    private final MinioClient minioClient;

    @Value("${minio.bucket-name}") private String bucketName;
    @Value("${minio.public-url}") private String publicUrl;
    @Value("${minio.access-key}") private String minioAccessKey;
    @Value("${minio.secret-key}") private String minioSecretKey;

    public CompanyServiceImpl(CompanyRepository cRepo, MemberRepository mRepo, MinioClient minio) {
        this.companyRepository = cRepo;
        this.memberRepository = mRepo;
        this.minioClient = minio;
    }

    @Override
    public Company getCompanyById(UUID id) {
        return companyRepository.findById(id).orElse(null); 
    }

    private void initDefaultCompanyData(Company c) {
        if (c.getName() == null) c.setName("tesfafdat");
        if (c.getDescription() == null) c.setDescription("description test");
        if (c.getIndustry() == null) c.setIndustry("tech");
        if (c.getEmployees() == null) c.setEmployees("1 - 50");
        if (c.getFoundedDate() == null) c.setFoundedDate("2021-07-31");
        if (c.getSocialLinks() == null || c.getSocialLinks().isEmpty()) {
            c.setSocialLinks(new ArrayList<>(List.of("", "", "", "", "")));
        }
        if (c.getPhotoUrls() == null || c.getPhotoUrls().isEmpty()) {
            c.setPhotoUrls(new ArrayList<>(List.of("", "", "")));
        }
    }

    @Override
    public Company getCurrentCompany(UUID ownerId) {
        if (ownerId != null) {
            Optional<Company> userCompany = companyRepository.findByOwnerId(ownerId);
            if (userCompany.isPresent()) {
                return userCompany.get();
            }

            Optional<Company> unassigned = companyRepository.findFirstByOwnerIdIsNull();
            if (unassigned.isPresent()) {
                Company c = unassigned.get();
                c.setOwnerId(ownerId);
                initDefaultCompanyData(c);
                return companyRepository.save(c);
            }

            Company draft = new Company();
            draft.setOwnerId(ownerId);
            initDefaultCompanyData(draft);
            return companyRepository.save(draft);
        }

        return companyRepository.findFirstByOwnerIdIsNull()
                .or(() -> companyRepository.findTopByOrderByUpdatedAtDesc())
                .orElseGet(() -> {
                    Company def = new Company();
                    initDefaultCompanyData(def);
                    return companyRepository.save(def);
                });
    }

    @Override
    public Company createDraftCompany(UUID ownerId) {
        if (ownerId != null) {
            return companyRepository.findByOwnerId(ownerId)
                    .orElseGet(() -> {
                        Company draft = new Company();
                        draft.setOwnerId(ownerId);
                        initDefaultCompanyData(draft);
                        return companyRepository.save(draft);
                    });
        }
        Company draft = new Company();
        initDefaultCompanyData(draft);
        return companyRepository.save(draft);
    }

    @Override
    public Company createCompany(CompanyUpdateDto dto, UUID ownerId) {
        Company c = (ownerId != null)
                ? companyRepository.findByOwnerId(ownerId).orElseGet(Company::new)
                : new Company();
        if (ownerId != null) {
            c.setOwnerId(ownerId);
        }
        c.setName(dto.name());
        c.setDescription(dto.description());
        c.setLogoUrl(dto.logoUrl());
        c.setUrl(dto.url());
        c.setBio(dto.bio());
        c.setIndustry(dto.industry());
        c.setEmployees(dto.employees());
        c.setFoundedDate(dto.foundedDate());
        c.setPhotoUrls(dto.photoUrls() != null ? new ArrayList<>(dto.photoUrls()) : new ArrayList<>());
        c.setSocialLinks(dto.socialLinks() != null ? new ArrayList<>(dto.socialLinks()) : new ArrayList<>());
        c.setComplete(true);
        return companyRepository.save(c);
    }

    @Override
    public Company createCompany(CompanyUpdateDto dto) {
        return createCompany(dto, null);
    }

    @Override
    public Company createCompany(Company company) {
        return companyRepository.save(company);
    }

    @Override
    public Company updateCompanyProfile(UUID id, CompanyUpdateDto dto, UUID ownerId) {
        Company c = companyRepository.findById(id).orElseGet(() -> {
            if (ownerId != null) {
                return companyRepository.findByOwnerId(ownerId).orElseGet(Company::new);
            }
            return new Company();
        });
        if (ownerId != null && c.getOwnerId() == null) {
            c.setOwnerId(ownerId);
        }
        c.setName(dto.name());
        c.setDescription(dto.description());
        c.setLogoUrl(dto.logoUrl());
        c.setUrl(dto.url());
        c.setBio(dto.bio());
        c.setIndustry(dto.industry());
        c.setEmployees(dto.employees());
        c.setFoundedDate(dto.foundedDate());
        c.setPhotoUrls(dto.photoUrls() != null ? new ArrayList<>(dto.photoUrls()) : new ArrayList<>());
        c.setSocialLinks(dto.socialLinks() != null ? new ArrayList<>(dto.socialLinks()) : new ArrayList<>());
        c.setComplete(true);
        return companyRepository.save(c);
    }

    @Override
    public Company updateCompanyProfile(UUID id, CompanyUpdateDto dto) {
        return updateCompanyProfile(id, dto, null);
    }

    @Override
    public void hireEmployee(UUID companyId, UUID userId) {
        Member m = new Member();
        m.setCompany(companyRepository.findById(companyId).get());
        m.setUserId(userId);
        memberRepository.save(m);
    }

    @Override
    public void fireEmployee(UUID companyId, UUID userId) {
        Member m = memberRepository.findByCompanyIdAndUserId(companyId, userId).get();
        memberRepository.delete(m);
    }

    @Override
    public List<Member> getCompanyMembers(UUID companyId) {
        return memberRepository.findByCompanyId(companyId);
    }

    @Override
    public String uploadCompanyLogo(UUID companyId, MultipartFile file) {
        try {
            String objectKey = "company-logos/" + companyId + "/" + UUID.randomUUID() + "-" + file.getOriginalFilename();
            
            minioClient.putObject(PutObjectArgs.builder()
                    .bucket(bucketName).object(objectKey)
                    .stream(file.getInputStream(), file.getSize(), -1L)
                    .contentType(file.getContentType()).build());

            String url = publicMinioClient().getPresignedObjectUrl(
                    GetPresignedObjectUrlArgs.builder().method(Http.Method.GET)
                    .bucket(bucketName).object(objectKey).build());

            Company c = companyRepository.findById(companyId).get();
            c.setLogoUrl(url);
            
            companyRepository.save(c);
            
            return url;
        } catch (Exception e) {
            throw new RuntimeException("Upload failed: " + e.getMessage());
        }
    }

    @Override
    public String uploadCompanyPhoto(UUID companyId, MultipartFile file) {
        try {
            String objectKey = "company-photos/" + companyId + "/" + UUID.randomUUID() + "-" + file.getOriginalFilename();
            
            minioClient.putObject(PutObjectArgs.builder()
                    .bucket(bucketName).object(objectKey)
                    .stream(file.getInputStream(), file.getSize(), -1L)
                    .contentType(file.getContentType()).build());

            return publicMinioClient().getPresignedObjectUrl(
                    GetPresignedObjectUrlArgs.builder().method(Http.Method.GET)
                    .bucket(bucketName).object(objectKey).build());
        } catch (Exception e) {
            throw new RuntimeException("Upload failed: " + e.getMessage());
        }
    }

    private MinioClient publicMinioClient() {
        return MinioClient.builder().endpoint(publicUrl)
                .credentials(minioAccessKey, minioSecretKey).build();
    }
}