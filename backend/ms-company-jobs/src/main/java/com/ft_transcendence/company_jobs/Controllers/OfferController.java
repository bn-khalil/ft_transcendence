package com.ft_transcendence.company_jobs.Controllers;

import com.ft_transcendence.company_jobs.Dtos.OfferDto;
import com.ft_transcendence.company_jobs.Dtos.OfferListDto;
import com.ft_transcendence.company_jobs.Dtos.OfferSummaryDto;
import com.ft_transcendence.company_jobs.Dtos.ResponsePage;
import com.ft_transcendence.company_jobs.enums.Categories;
import com.ft_transcendence.company_jobs.enums.JobTypes;
import com.ft_transcendence.company_jobs.services.OfferService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
public class OfferController {
    private final OfferService offerService;

    @PostMapping("/offers")
    public ResponseEntity<OfferDto> createNewOffer(
            @RequestBody @Valid OfferDto offerDto,
            @RequestHeader("X-Company-Id") UUID companyId
    ){
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(this.offerService.createNewOffer(offerDto, companyId));
    }

    @GetMapping("/offers")
    public  ResponseEntity<ResponsePage<OfferSummaryDto>> getAllOffers(
            @PageableDefault(size = 5) Pageable pageable,
            @RequestParam(name = "search", required = false) String searchKey,
            @RequestParam(name = "categories", required = false) List<Categories> categories,
            @RequestParam(name = "jobtypes", required = false) List<JobTypes> jobTypes,
            @RequestParam(name = "userLon", required = false) Double userLon,
            @RequestParam(name = "userLat", required = false) Double userLat
    ){
        System.out.print(categories);
        System.out.print(jobTypes);
        return ResponseEntity.ok()
                .body(this.offerService.getAllOffers(searchKey, categories, jobTypes, userLon, userLat, pageable));
    }

    @GetMapping("/company/{companyId}/offers")
    public ResponseEntity<ResponsePage<OfferListDto>> getOfferListByCompany(
            @PathVariable UUID companyId,
            @RequestHeader(value = "X-Company-Id", required = false) UUID callerCompanyId,
            @PageableDefault(size = 5) Pageable pageable
    ){
        return ResponseEntity
                .status(HttpStatus.OK)
                .body(this.offerService.getOffersByCompany(companyId, callerCompanyId, pageable));
    }


    @GetMapping("/offers/{offerId}")
    public ResponseEntity<OfferDto> getSingleOffer(
            @PathVariable UUID offerId
    ){
        return ResponseEntity
                .status(HttpStatus.OK)
                .body(this.offerService.getOfferById(offerId));
    }


    @PatchMapping("/offers/{offerId}")
    public ResponseEntity<OfferDto> editAnOffer(
            @PathVariable UUID offerId,
            @RequestBody @Valid OfferDto offerDto,
            @RequestHeader("X-Company-Id") UUID companyId
    ){
        return ResponseEntity.status(HttpStatus.OK)
                .body(this.offerService.editOffer(offerId, offerDto, companyId));
    }

    @PatchMapping("/offers/{offerId}/close")
    public ResponseEntity<OfferDto> closeAnOffer(
            @PathVariable UUID offerId,
            @RequestHeader("X-Company-Id") UUID companyId
    ){
        return ResponseEntity.status(HttpStatus.OK)
                .body(this.offerService.closeOffer(offerId, companyId));
    }

    @DeleteMapping("/offers/{offerId}")
    public ResponseEntity<Void> deleteAnOffer(
            @PathVariable UUID offerId,
            @RequestHeader("X-Company-Id") UUID companyId
    ){
        this.offerService.deleteOfferByCompany(companyId, offerId);
        return ResponseEntity
                .status(HttpStatus.NO_CONTENT)
                .build();
    }
}
