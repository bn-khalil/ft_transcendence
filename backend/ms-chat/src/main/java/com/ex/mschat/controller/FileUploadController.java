package com.ex.mschat.controller;

import com.ex.mschat.dto.FileUploadResponseDto;
import com.ex.mschat.service.FriendSystemService;
import com.ex.mschat.service.MessageService;

import io.minio.*;
import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Set;
import java.util.UUID;
@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor  
public class FileUploadController {

    private final MinioClient minioClient;
    private final MessageService messageService;
    private final FriendSystemService fService;

    @Value("${minio.bucket-name}")
    private String bucketName;
    private static final Set<String> ALLOWED_TYPES=
            Set.of(
                    "image/jpeg",
                    "image/png",
                    "image/webp",
                    "image/gif",
                    "application/pdf",
                    "application/msword",
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            );

@PostMapping("/upload/{receiverId}")
    public ResponseEntity<FileUploadResponseDto> uploadFile(@RequestParam("file") MultipartFile file, @PathVariable("receiverId") String receiverId , @RequestHeader("X-Chat-User-Id") String callerId) {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("Cannot upload an empty file.");
        }
        if (file.getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException("File size exceeds the maximum limit of 5MB.");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType))
            throw new IllegalArgumentException("Unsupported file type");
        if (fService.checkBlockCase(callerId, receiverId))
            throw new SecurityException("A block relationship detected");
        try {
            String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();

            boolean found = minioClient.bucketExists(
                    BucketExistsArgs.builder().bucket(bucketName).build()
            );
            if (!found) {
                minioClient.makeBucket(
                        MakeBucketArgs.builder().bucket(bucketName).build()
                );
            }

            minioClient.putObject(
                    PutObjectArgs.builder()
                            .bucket(bucketName)
                            .object(fileName)
                            .stream(file.getInputStream(), file.getSize(), (long)-1)
                            .contentType(contentType)
                            .userMetadata(Map.of("owner-id", callerId))
                            .build()
            );
            String fileUrl = fileName;

            return ResponseEntity.ok(new FileUploadResponseDto(fileUrl));

        } catch (Exception e) {
            throw new IllegalStateException("File upload failed: " + e.getMessage());
        }
    }

    @GetMapping("/files/{fileName}")
    public ResponseEntity<InputStreamResource> getFile(@PathVariable String fileName,
                                                        @RequestHeader("X-Chat-User-Id") String callerId
    ) {
        messageService.checkAttachmentAccess(fileName, callerId);
        try {
            StatObjectResponse stat = minioClient.statObject(
                    StatObjectArgs.builder()
                            .bucket(bucketName)
                            .object(fileName)
                            .build()
            );

            InputStreamResource resource = new InputStreamResource(
                    minioClient.getObject(
                            GetObjectArgs.builder()
                                    .bucket(bucketName)
                                    .object(fileName)
                                    .build()
                    )
            );

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(stat.contentType()))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + fileName + "\"")
                    .body(resource);

        } catch (Exception e) {
            throw new NoSuchElementException("File not found: " + fileName);
        }
    }
}