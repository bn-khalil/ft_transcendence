package com.ft_transcendence.company_jobs.services.Impl;

import com.ft_transcendence.company_jobs.Exceptions.StorageException;
import com.ft_transcendence.company_jobs.services.ResumeService;
import io.minio.GetPresignedObjectUrlArgs;

import io.minio.Http;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
public class ResumeServiceImpl implements ResumeService {

    private final MinioClient minioClient;

    @Value("${minio.bucket-name}")
    private String bucketName;

    @Override
    public String uploadFile( MultipartFile resume) {
        if (resume == null || resume.isEmpty())
            throw new IllegalArgumentException("Cannot upload an empty or null file");
        String objectKey = "resumes/" + UUID.randomUUID() + "/cv.pdf";
        try {
            minioClient.putObject(
                    PutObjectArgs.builder()
                            .bucket(bucketName)
                            .object(objectKey)
                            .stream(resume.getInputStream(), resume.getSize(), -1L)
                            .contentType("application/pdf")
                            .build()
            );
            return objectKey;
        } catch (Exception e) {
            throw new StorageException("Failed to upload file to storage: " + e.getMessage());
        }
    }

    @Override
    public String getFileUrl(String objectKey) {
        try {
            return minioClient.getPresignedObjectUrl(
                    GetPresignedObjectUrlArgs.builder()
                            .method(Http.Method.GET)
                            .bucket(bucketName)
                            .object(objectKey)
                            .expiry(1, TimeUnit.DAYS)
                            .build()
            );
        } catch (Exception e) {
            throw new StorageException("Failed to generate file preview URL: " + e.getMessage());
        }
    }
}
