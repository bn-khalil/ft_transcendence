package com.ft_transcendence.company_jobs.Entities;

import com.ft_transcendence.company_jobs.enums.ApplicationStatus;
import jakarta.persistence.*;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.util.List;
import java.util.UUID;

@Setter
@Getter
@Builder
@Entity
@Table(
    name = "applications",
    uniqueConstraints = @UniqueConstraint(name = "uk_application_user_offer", columnNames = {"user_id", "offer_id"})
)
@AllArgsConstructor 
@NoArgsConstructor
public class Application extends BaseEntity {

    @ManyToOne
    @JoinColumn(nullable = false, name = "offer_id")
    private Offer offer;

    @Column(nullable = false)
    private UUID userId;

    @OneToOne(mappedBy = "application", cascade = CascadeType.REMOVE)
    private Interview interview;

    @ManyToOne
    private Company company;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ApplicationStatus reviewProcess;

    @Column(nullable = false)
    private String applicationEmail;

    @Column(nullable = false)
    private String applicationPhone;

    private String resumeStoragePath;

    @ElementCollection
    @CollectionTable(name = "application_urls", joinColumns = @JoinColumn(name = "application_id"))
    private List<
        @Size(max = 255, message = "URL cannot exceed 255 characters")
        String
    > applicationUrls;

    private String fullName;

    @Column(length = 500)
    private String description;

    @Column(nullable = false)
    private boolean isHired = false;

    @Column(nullable = false)
    private boolean isInReview = false;

    @Column(nullable = false)
    private boolean isInShortList = false;

    @Column(nullable = false)
    private boolean isInInterview = false;

    @Column(nullable = false)
    private boolean isRejected = false;

}
