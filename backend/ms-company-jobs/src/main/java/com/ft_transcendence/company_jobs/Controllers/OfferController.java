package com.ft_transcendence.company_jobs.Controllers;

import com.ft_transcendence.company_jobs.Dtos.OfferDto;
import com.ft_transcendence.company_jobs.repositories.OfferRepository;
import com.ft_transcendence.company_jobs.services.OfferService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.repository.query.Param;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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

    @GetMapping("{offerId}")
    public ResponseEntity<OfferDto> getSingleOffer(
            @PathVariable("offerId") UUID offerId
    ){
        return ResponseEntity
                .status(HttpStatus.OK)
                .body(this.offerService.getOfferById(offerId));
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
