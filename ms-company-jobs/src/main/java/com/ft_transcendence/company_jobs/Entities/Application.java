package com.ft_transcendence.company_jobs.Entities;

import com.ft_transcendence.company_jobs.enums.ApplicationStatus;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

import java.util.UUID;

@Setter
@Getter
@Builder
@Entity
@Table(name = "applications")
@AllArgsConstructor
public class Application extends BaseEntity {
    private UUID offerId;

    private UUID userId;

    private ApplicationStatus reviewProcess;
    // company id
}
