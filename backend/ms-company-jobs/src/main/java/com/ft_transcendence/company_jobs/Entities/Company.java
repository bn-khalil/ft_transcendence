package com.ft_transcendence.company_jobs.Entities;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.util.List;

@Entity
@Table(name = "companies")
@Getter
@Setter
public class Company extends BaseEntity {

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, length = 2000)
    private String description;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String logoUrl;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String bio;

    @Column(nullable = false)
    private String url;

    @Column(nullable = false)
    private String companyOffers;

    @Column(nullable = false)
    private String companyTeam;

    @Column(nullable = false)
    private String companyContact;

    @Column(nullable = false)
    private String industry;

    @Column(nullable = false)
    private String employees;

    @Column(nullable = false)
    private String foundedDate;

    @ElementCollection
    @CollectionTable(name = "company_social_links", joinColumns = @JoinColumn(name = "company_id"))
    @Column(name = "social_link", nullable = false)
    private List<String> socialLinks;

    @ElementCollection
    @CollectionTable(name = "company_photos", joinColumns = @JoinColumn(name = "company_id"))
    @Column(name = "photo_url", nullable = false, columnDefinition = "TEXT")
    private List<String> photoUrls;
}