package com.ft_transcendence.company_jobs.Controllers;

import com.ft_transcendence.company_jobs.Dtos.OfferDto;
import com.ft_transcendence.company_jobs.Entities.Offer;
import com.ft_transcendence.company_jobs.mappers.OfferMapper;
import com.ft_transcendence.company_jobs.repositories.OfferRepository;
import com.ft_transcendence.company_jobs.services.OfferService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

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
    public  ResponseEntity<List<OfferDto>> getAllOffers(){
        System.out.println("hello");
        List<Offer> offers = this.offerRepository.findAll();
        return ResponseEntity.ok()
                .body(offers.stream().map(OfferMapper::toDto).toList());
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
