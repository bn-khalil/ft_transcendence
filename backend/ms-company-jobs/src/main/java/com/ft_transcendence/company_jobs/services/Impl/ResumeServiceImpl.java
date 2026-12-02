package com.ft_transcendence.company_jobs.services.Impl;

import com.ft_transcendence.company_jobs.Exceptions.StorageException;
import com.ft_transcendence.company_jobs.services.ResumeService;
import io.minio.BucketExistsArgs;
import io.minio.GetPresignedObjectUrlArgs;
import io.minio.Http;
import io.minio.MakeBucketArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import io.minio.RemoveObjectArgs;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@Service
public class ResumeServiceImpl implements ResumeService {

    private final MinioClient minioClient;
    private final MinioClient minioClientPublic;

    public ResumeServiceImpl(
            MinioClient minioClient,
            @Qualifier("minioClientPublic") MinioClient minioClientPublic) {
        this.minioClient = minioClient;
        this.minioClientPublic = minioClientPublic;
    }

    @Value("${minio.bucket-name}")
    private String bucketName;

    @Override
    public String uploadFile(MultipartFile resume) {
        if (resume == null || resume.isEmpty())
            throw new IllegalArgumentException("Cannot upload an empty or null file");
        if (!isPdf(resume))
            throw new IllegalArgumentException("Only PDF resume files are allowed");
        String objectKey = "resumes/" + UUID.randomUUID() + "/cv.pdf";
        try {
            ensureBucketExists();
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

    private boolean isPdf(MultipartFile resume) {
        String contentType = resume.getContentType();
        if (contentType != null && !contentType.equalsIgnoreCase("application/pdf"))
            return false;
        try (InputStream in = resume.getInputStream()) {
            byte[] header = in.readNBytes(5);
            return new String(header, StandardCharsets.US_ASCII).equals("%PDF-");
        } catch (IOException e) {
            return false;
        }
    }

    private void ensureBucketExists() throws Exception {
        if (!minioClient.bucketExists(BucketExistsArgs.builder().bucket(bucketName).build())) {
            minioClient.makeBucket(MakeBucketArgs.builder().bucket(bucketName).build());
        }
    }

    @Override
    public String getFileUrl(String objectKey) {
        try {
            return minioClientPublic.getPresignedObjectUrl(
                    GetPresignedObjectUrlArgs.builder()
                            .method(Http.Method.GET)
                            .bucket(bucketName)
                            .object(objectKey)
                            .expiry(5, TimeUnit.MINUTES)
                            .build()
            );
        } catch (Exception e) {
            throw new StorageException("Failed to generate file preview URL: " + e.getMessage());
        } 
    }

    @Override
    public void deleteFile(String objectKey) {
        if (objectKey == null || objectKey.isBlank()) {
            return;
        }
        try {
            minioClient.removeObject(
                    RemoveObjectArgs.builder()
                            .bucket(bucketName)
                            .object(objectKey)
                            .build()
            );
        } catch (Exception e) {
            throw new StorageException("Failed to delete file from storage: " + e.getMessage());
        }
    }
}
