package com.ft_transcendence.company_jobs.Controllers;

import com.ft_transcendence.company_jobs.Dtos.ApplicationDto;
import com.ft_transcendence.company_jobs.Dtos.ResponsePage;
import com.ft_transcendence.company_jobs.services.ApplicationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping
@RequiredArgsConstructor
public class ApplicationController {

    final private ApplicationService applicationService;

    @PostMapping("/offers/applications")
    public ResponseEntity<ApplicationDto> applyForNewOffer(
            @RequestBody ApplicationDto request
    ){
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(applicationService.createNewApplication(request));
    }

    @GetMapping("/offers/applications/{applicationId}")
    public ResponseEntity<ApplicationDto> getApplication(
            @PathVariable UUID applicationId){
        return ResponseEntity.status(HttpStatus.OK)
                .body(applicationService.getApplicationById(applicationId));
    }

    @GetMapping("/offers/{offerId}/applications")
    public ResponseEntity<ResponsePage<ApplicationDto>> getAllOfferApplications(
            @PathVariable UUID offerId,
            @PageableDefault(size = 5) Pageable pageable
    ){
        return ResponseEntity.status(HttpStatus.OK)
                .body(applicationService.getAllApplicationsByOffer(offerId, pageable));
    }

    @PatchMapping("/applications/{applicationId}")
    public ResponseEntity<ApplicationDto> getAllOfferApplications(
            @PathVariable UUID applicationId,
            @RequestBody ApplicationDto request){
        return ResponseEntity.status(HttpStatus.OK)
                .body(applicationService.editOffer(applicationId, request));
    }



//    @GetMapping("/users/me/applications")

//    @GetMapping("/users/me/applications/{applicationId}")

//    @GetMapping("/company/{companyId}/applications")

//    @GetMapping("/company/{companyId}/offers/{offerId}/applications")


}
