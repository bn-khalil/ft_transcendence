package com.ft_transcendence.company_jobs.Controllers;

import com.ft_transcendence.company_jobs.Dtos.AppledDto;
import com.ft_transcendence.company_jobs.Dtos.ApplicationCompanyDto;
import com.ft_transcendence.company_jobs.Dtos.ApplicationDto;
import com.ft_transcendence.company_jobs.Dtos.ApplicationResDto;
import com.ft_transcendence.company_jobs.Dtos.ApplicationsInterviewDto;
import com.ft_transcendence.company_jobs.Dtos.ResponsePage;
import com.ft_transcendence.company_jobs.enums.ApplicationStatus;
import com.ft_transcendence.company_jobs.repositories.ApplicationRepository;
import com.ft_transcendence.company_jobs.services.ApplicationService;
import com.ft_transcendence.company_jobs.services.ResumeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
// import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping
@RequiredArgsConstructor
public class ApplicationController {

    final private ApplicationService applicationService;
    final private ResumeService resumeService;
    final private ApplicationRepository applicationRepository;

    @GetMapping("/applications/{id}/resume-url")
    public ResponseEntity<Map<String, String>> getResumeUrl(@PathVariable UUID id) {
        String objectKey = applicationService.getResumePathForApplication(id);
        String path = resumeService.getFileUrl(objectKey);

        return ResponseEntity.ok(Map.of("url", path));
    }

    @PostMapping("/offers/applications")
    public ResponseEntity<ApplicationDto> applyForNewOffer(
            @RequestPart("applicationData") @Valid ApplicationDto request,
            @RequestPart("resume") MultipartFile resume
    ){
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(applicationService.createNewApplication(request, resume));
    }

    @GetMapping("/application/{applicationId}")
    public ResponseEntity<ApplicationsInterviewDto> getApplication(
            @PathVariable UUID applicationId){
        return ResponseEntity.status(HttpStatus.OK)
                .body(applicationService.getApplicationById(applicationId));
    }

        @PatchMapping("/application/{applicationId}")
    public ResponseEntity<ApplicationDto> editApplication(
            @PathVariable UUID applicationId,
            @RequestBody ApplicationDto applicationDto ){
        return ResponseEntity.status(HttpStatus.OK)
                .body(applicationService.editOffer(applicationId, applicationDto));
    }

    @GetMapping("/offers/{offerId}/applications")
    public ResponseEntity<ResponsePage<ApplicationDto>> getAllOfferApplications(
            @PathVariable UUID offerId,
            @PageableDefault(size = 5) Pageable pageable
    ){
        return ResponseEntity.status(HttpStatus.OK)
                .body(applicationService.getAllApplicationsByOffer(offerId, pageable));
    }

    @GetMapping("/user/{userId}/applications")
    public ResponseEntity<ResponsePage<ApplicationCompanyDto>> getApplicationsByUserId(
            @PathVariable UUID userId,
            @RequestParam(name = "category", required = false) ApplicationStatus category,
            @PageableDefault(size = 5) Pageable pageable
    ){
        return ResponseEntity.status(HttpStatus.OK)
                .body(applicationService.getAllApplicationsByUser(userId, category, pageable));
    }

    @GetMapping("/company/{companyId}/applications")
    public ResponseEntity<ResponsePage<ApplicationResDto>> getApplicationsByCompany(
            @PathVariable UUID companyId,
            @PageableDefault(size = 5) Pageable pageable
    ){
        return ResponseEntity.status(HttpStatus.OK)
                .body(applicationService.getAllApplicationsByCompany(companyId, pageable));
    }

        @GetMapping("/offer/{offerId}/user/{userId}/application")
    public ResponseEntity<AppledDto> getApplicationForUserAndOffer(
            @PathVariable UUID offerId,
            @PathVariable UUID userId
    ){
        return ResponseEntity.status(HttpStatus.OK)
                .body(applicationService.getApplicationForUserAndOffer(offerId, userId));
    }

    @DeleteMapping("/application/{applicationId}")
    public ResponseEntity<Void> deleteApplication(
        @PathVariable UUID applicationId){
        this.applicationRepository.deleteById(applicationId);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }

    
//    @GetMapping("/users/me/applications")

//    @GetMapping("/users/me/applications/{applicationId}")

//    @GetMapping("/company/{companyId}/applications")

//    @GetMapping("/company/{companyId}/offers/{offerId}/applications")

}
