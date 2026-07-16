package com.ft_transcendence.company_jobs.Controllers;

import com.ft_transcendence.company_jobs.Dtos.OfferDto;
import com.ft_transcendence.company_jobs.Dtos.ResponsePage;
import com.ft_transcendence.company_jobs.enums.Categories;
import com.ft_transcendence.company_jobs.enums.JobTypes;
import com.ft_transcendence.company_jobs.repositories.OfferRepository;
import com.ft_transcendence.company_jobs.services.OfferService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/offers")
@RequiredArgsConstructor
public class OfferController {
    private final OfferService offerService;
    private final OfferRepository offerRepository;

    @PostMapping
    public ResponseEntity<OfferDto> createNewOffer(
            @RequestBody OfferDto offerDto
    ){
        System.out.println(offerDto);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(this.offerService.createNewOffer(offerDto));
    }

    @GetMapping
    public  ResponseEntity<ResponsePage<OfferDto>> getAllOffers(
            @PageableDefault(size = 5) Pageable pageable,
            @RequestParam(name = "search", required = false) String searchKey,
            @RequestParam(name = "categories", required = false) List<Categories> categories,
            @RequestParam(name = "jobType", required = false) JobTypes jobTypes,
            @RequestParam(name = "userLon", required = false) Double Longitude,
            @RequestParam(name = "userlat", required = false) Double Latitude
    ){
        System.out.println(categories);
        return ResponseEntity.ok()
                .body(this.offerService.getAllOffers(searchKey, categories, jobTypes, pageable));
    }

    @GetMapping("{offerId}")
    public ResponseEntity<OfferDto> getSingleOffer(
            @PathVariable("offerId") UUID offerId
    ){
        return ResponseEntity
                .status(HttpStatus.OK)
                .body(this.offerService.getOfferById(offerId));
    }

    @PatchMapping("{offerId}")
    public ResponseEntity<OfferDto> editAnOffer(
            @PathVariable("offerId") UUID offerId,
            @RequestBody OfferDto offerDto
    ){
        return ResponseEntity.status(HttpStatus.OK)
                .body(this.offerService.editOffer(offerId, offerDto));
    }

    @DeleteMapping("{offerId}")
    public ResponseEntity<Void> deleteAnOffer(
            @PathVariable("offerId") UUID offerId
    ){
        this.offerRepository.deleteById(offerId);
        return ResponseEntity
                .status(HttpStatus.NO_CONTENT)
                .build();
    }
}
