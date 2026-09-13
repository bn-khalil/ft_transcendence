package com.ft_transcendence.company_jobs.Entities;

import com.ft_transcendence.company_jobs.enums.InterviewStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Setter
@Getter
@Builder
@Entity
@Table(name = "interviews")
@AllArgsConstructor
@NoArgsConstructor
public class Interview extends BaseEntity {
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "applicant_id", nullable = false, unique = true)
    Application application;

    @Column(nullable = false)
    LocalDateTime interviewDate;

    @Column(nullable = false)
    String location;

    @Column
    String notes;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private InterviewStatus status = InterviewStatus.SCHEDULED;
}
