package com.ft_transcendence.company_jobs.services;

import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

public interface ResumeService {
    String uploadFile(MultipartFile resume);
    String getFileUrl(String objectKey);
}
