package com.ft_transcendence.company_jobs.Controllers;

import com.ft_transcendence.company_jobs.Dtos.AppledDto;
import com.ft_transcendence.company_jobs.Dtos.ApplicationCompanyDto;
import com.ft_transcendence.company_jobs.Dtos.ApplicationDto;
import com.ft_transcendence.company_jobs.Dtos.ApplicationResDto;
import com.ft_transcendence.company_jobs.Dtos.ApplicationsInterviewDto;
import com.ft_transcendence.company_jobs.Dtos.ResponsePage;
import com.ft_transcendence.company_jobs.Entities.Application;
import com.ft_transcendence.company_jobs.Exceptions.ForbiddenException;
import com.ft_transcendence.company_jobs.Exceptions.NotFoundException;
import com.ft_transcendence.company_jobs.enums.ApplicationStatus;
import com.ft_transcendence.company_jobs.repositories.ApplicationRepository;
import com.ft_transcendence.company_jobs.services.ApplicationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

@RestController
@RequestMapping
@RequiredArgsConstructor
public class ApplicationController {

    final private ApplicationService applicationService;
    final private ApplicationRepository applicationRepository;

    private void checkApplicationAccess(UUID applicationId, UUID callerUserId, UUID callerCompanyId) {
        Application application = this.applicationRepository.findById(applicationId).orElseThrow(
                () -> new NotFoundException("Application Not Found!")
        );
        boolean isUserOwner = callerUserId != null && callerUserId.equals(application.getUserId());
        boolean isCompanyOwner = callerCompanyId != null
                && application.getCompany() != null
                && callerCompanyId.equals(application.getCompany().getId());
        if (!isUserOwner && !isCompanyOwner) {
            throw new ForbiddenException("You are not allowed to access this application!");
        }
    }

    @GetMapping("/applications/{id}/resume")
    public ResponseEntity<byte[]> getResume(
            @PathVariable UUID id,
            @RequestHeader(value = "X-User-Id", required = false) UUID callerUserId,
            @RequestHeader(value = "X-Company-Id", required = false) UUID callerCompanyId
    ) {
        byte[] pdf = applicationService.getResume(id, callerUserId, callerCompanyId);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"resume.pdf\"")
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .body(pdf);
    }

    @PostMapping("/offers/applications")
    public ResponseEntity<ApplicationDto> applyForNewOffer(
            @RequestPart("applicationData") @Valid ApplicationDto request,
            @RequestPart("resume") MultipartFile resume,
            @RequestHeader("X-User-Id") UUID userId
    ){
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(applicationService.createNewApplication(request, resume, userId));
    }

    @GetMapping("/application/{applicationId}")
    public ResponseEntity<ApplicationsInterviewDto> getApplication(
            @PathVariable UUID applicationId,
            @RequestHeader(value = "X-User-Id", required = false) UUID callerUserId,
            @RequestHeader(value = "X-Company-Id", required = false) UUID callerCompanyId
    ){
        checkApplicationAccess(applicationId, callerUserId, callerCompanyId);
        return ResponseEntity.status(HttpStatus.OK)
                .body(applicationService.getApplicationById(applicationId));
    }

    @PatchMapping("/application/{applicationId}")
    public ResponseEntity<ApplicationDto> editApplication(
            @PathVariable UUID applicationId,
            @RequestBody ApplicationDto applicationDto,
            @RequestHeader("X-Company-Id") UUID callerCompanyId
    ){
        checkApplicationAccess(applicationId, null, callerCompanyId);
        return ResponseEntity.status(HttpStatus.OK)
                .body(applicationService.editApplication(applicationId, applicationDto));
    }

    @GetMapping("/offers/{offerId}/applications")
    public ResponseEntity<ResponsePage<ApplicationDto>> getAllOfferApplications(
            @PathVariable UUID offerId,
            @RequestHeader("X-Company-Id") UUID callerCompanyId,
            @PageableDefault(size = 5) Pageable pageable
    ){
        return ResponseEntity.status(HttpStatus.OK)
                .body(applicationService.getAllApplicationsByOffer(offerId, callerCompanyId, pageable));
    }

    @GetMapping("/user/{userId}/applications")
    public ResponseEntity<ResponsePage<ApplicationCompanyDto>> getApplicationsByUserId(
            @PathVariable UUID userId,
            @RequestHeader("X-User-Id") UUID callerUserId,
            @RequestParam(name = "category", required = false) ApplicationStatus category,
            @PageableDefault(size = 5) Pageable pageable
    ){
        if (!callerUserId.equals(userId))
            throw new ForbiddenException("You are not allowed to view applications for another user!");
        return ResponseEntity.status(HttpStatus.OK)
                .body(applicationService.getAllApplicationsByUser(userId, category, pageable));
    }

    @GetMapping("/company/{companyId}/applications")
    public ResponseEntity<ResponsePage<ApplicationResDto>> getApplicationsByCompany(
            @PathVariable UUID companyId,
            @RequestHeader("X-Company-Id") UUID callerCompanyId,
            @RequestParam(name = "category", required = false) ApplicationStatus category,
            @RequestParam(name = "search", required = false) String search,
            @PageableDefault(size = 5) Pageable pageable
    ){
        if (!companyId.equals(callerCompanyId))
            throw new ForbiddenException("Company is not allowed to view applications for another company!");
        return ResponseEntity.status(HttpStatus.OK)
                .body(applicationService.getAllApplicationsByCompany(companyId, category, search, pageable));
    }

    @GetMapping("/offer/{offerId}/user/{userId}/application")
    public ResponseEntity<AppledDto> getApplicationForUserAndOffer(
            @PathVariable UUID offerId,
            @PathVariable UUID userId,
            @RequestHeader("X-User-Id") UUID callerUserId
    ){
        if (!callerUserId.equals(userId))
            throw new ForbiddenException("You are not allowed to check application status for another user!");
        return ResponseEntity.status(HttpStatus.OK)
                .body(applicationService.getApplicationForUserAndOffer(offerId, userId));
    }

    @DeleteMapping("/application/{applicationId}")
    public ResponseEntity<Void> deleteApplication(
            @PathVariable UUID applicationId,
            @RequestHeader("X-User-Id") UUID callerUserId
    ){
        this.applicationService.deleteApplication(applicationId, callerUserId);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }

    @DeleteMapping("/user/{userId}/applications")
	public ResponseEntity<Void> deleteAllApplicationsByUser(
			@PathVariable UUID userId,
			@RequestHeader("X-User-Id") UUID callerUserId
	){
		if (!callerUserId.equals(userId)) {
				throw new ForbiddenException("You are not allowed to delete applications for another user!");
		}
		this.applicationService.deleteAllByUserId(userId);
		return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
	}
}
