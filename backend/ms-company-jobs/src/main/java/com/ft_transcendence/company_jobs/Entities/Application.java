package com.ft_transcendence.company_jobs.Entities;

import com.ft_transcendence.company_jobs.enums.ApplicationStatus;
import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

@Setter
@Getter
@Builder
@Entity
@Table(name = "applications")
@AllArgsConstructor
@NoArgsConstructor
public class Application extends BaseEntity {

    @ManyToOne
    @JoinColumn(nullable = false, name = "offer_id")
    private Offer offer;

    @Column(nullable = false)
    private UUID userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ApplicationStatus reviewProcess;

    // company id
}
