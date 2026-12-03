package com.ft_transcendence.company_jobs.Controllers;

import com.ft_transcendence.company_jobs.Dtos.InterviewDto;
import com.ft_transcendence.company_jobs.services.InterviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequiredArgsConstructor
public class InterviewController {

    private final InterviewService interviewService;

    @GetMapping("/interview/{applicationId}")
    ResponseEntity<InterviewDto> getInterview(
            @PathVariable UUID applicationId,
            @RequestHeader(value = "X-User-Id", required = false) UUID callerUserId,
            @RequestHeader(value = "X-Company-Id", required = false) UUID callerCompanyId
    ){
        return ResponseEntity
                .status(HttpStatus.OK)
                .body(this.interviewService.getInterviewWithApplication(applicationId, callerUserId, callerCompanyId));
    }

    @PostMapping("/interview/create")
    ResponseEntity<InterviewDto> createNewInterView(
            @Valid @RequestBody InterviewDto interviewDto,
            @RequestHeader("X-Company-Id") UUID callerCompanyId
    ){
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(this.interviewService.createInterview(interviewDto, callerCompanyId));
    }

    @PatchMapping("/interview/{interviewId}/edit")
    ResponseEntity<InterviewDto> editInterview(
            @PathVariable UUID interviewId,
            @Valid @RequestBody InterviewDto interviewDto,
            @RequestHeader("X-Company-Id") UUID callerCompanyId
    ){
        return ResponseEntity
                .status(HttpStatus.OK)
                .body(this.interviewService.editInterview(interviewId, interviewDto, callerCompanyId));
    }

    @DeleteMapping("/interview/{interviewId}")
    ResponseEntity<Void> deleteInterview(
            @PathVariable UUID interviewId,
            @RequestHeader("X-Company-Id") UUID callerCompanyId
    ){
        this.interviewService.deleteInterview(interviewId, callerCompanyId);
        return ResponseEntity
                .status(HttpStatus.NO_CONTENT)
                .build();
    }
}
