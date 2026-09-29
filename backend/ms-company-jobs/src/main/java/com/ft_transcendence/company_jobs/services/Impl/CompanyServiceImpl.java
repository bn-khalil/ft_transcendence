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

import java.util.List;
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
        return companyRepository.findById(id).get(); 
    }

    @Override
    public Company getCurrentCompany() {
        return companyRepository.findTopByOrderByUpdatedAtDesc()
                .orElseGet(() -> companyRepository.save(new Company()));
    }

    @Override
    public Company createDraftCompany() {
        return companyRepository.save(new Company());
    }

    @Override
    public Company createCompany(CompanyUpdateDto dto) {
        Company c = new Company();
        c.setName(dto.name());
        c.setDescription(dto.description());
        c.setLogoUrl(dto.logoUrl());
        c.setUrl(dto.url());
        c.setBio(dto.bio());
        c.setIndustry(dto.industry());
        c.setEmployees(dto.employees());
        c.setFoundedDate(dto.foundedDate());
        c.setPhotoUrls(dto.photoUrls());
        c.setSocialLinks(dto.socialLinks());
        c.setComplete(true);
        return companyRepository.save(c);
    }

    @Override
    public Company createCompany(Company company) {
        return companyRepository.save(company);
    }

    @Override
    public Company updateCompanyProfile(UUID id, CompanyUpdateDto dto) {
        Company c = companyRepository.findById(id).get();
        c.setName(dto.name());
        c.setDescription(dto.description());
        c.setLogoUrl(dto.logoUrl());
        c.setUrl(dto.url());
        c.setBio(dto.bio());
        c.setIndustry(dto.industry());
        c.setEmployees(dto.employees());
        c.setFoundedDate(dto.foundedDate());
        c.setPhotoUrls(dto.photoUrls());
        c.setSocialLinks(dto.socialLinks());
        c.setComplete(true);
        return companyRepository.save(c);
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