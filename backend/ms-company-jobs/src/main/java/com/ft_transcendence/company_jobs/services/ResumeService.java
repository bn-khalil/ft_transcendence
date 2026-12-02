package com.ft_transcendence.company_jobs.services;

import org.springframework.web.multipart.MultipartFile;

public interface ResumeService {
    String uploadFile(MultipartFile resume);
    String getFileUrl(String objectKey);
    void deleteFile(String objectKey);
}
