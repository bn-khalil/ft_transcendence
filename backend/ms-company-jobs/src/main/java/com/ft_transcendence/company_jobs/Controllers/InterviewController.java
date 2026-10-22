package com.ft_transcendence.company_jobs.Controllers;

import com.ft_transcendence.company_jobs.Dtos.InterviewDto;
import com.ft_transcendence.company_jobs.repositories.InterviewRepository;
import com.ft_transcendence.company_jobs.services.InterviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequiredArgsConstructor
public class InterviewController {

    private final InterviewService interviewService;
    private final InterviewRepository interviewRepository;

    @GetMapping("/interview/{applicationId}")
    ResponseEntity<InterviewDto> getInterview(
            @PathVariable UUID applicationId
    ){
        return ResponseEntity
                .status(HttpStatus.OK)
                .body(this.interviewService.getInterviewWithApplication(applicationId));
    }


    @PostMapping("/interview/create")
    ResponseEntity<InterviewDto> createNewInterView(
            @RequestBody InterviewDto interviewDto
    ){
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(this.interviewService.createInterview(interviewDto));
    }


    @PatchMapping("/interview/{interviewId}/edit")
    ResponseEntity<InterviewDto> editInterview(
            @PathVariable UUID interviewId,
            @RequestBody @Valid InterviewDto interviewDto
    ){
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(this.interviewService.editInterview(interviewId, interviewDto));
    }

        @DeleteMapping("/interview/{interviewId}")
    ResponseEntity<InterviewDto> deleteInterview(
            @PathVariable UUID interviewId
    ){
        this.interviewRepository.deleteById(interviewId);
        return ResponseEntity
                .status(HttpStatus.NO_CONTENT)
                .build();
    }


}
