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

    @Column(length = 2000)
    private String description;

    // Expanded to hold massive image strings
    @Column(columnDefinition = "TEXT")
    private String logoUrl;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column
    private String url;

    @Column
    private String companyOffers;

    @Column
    private String companyTeam;

    @Column
    private String companyContact;

    @Column
    private String industry;

    @Column
    private String employees;

    @Column
    private String foundedDate;

    @ElementCollection
    @CollectionTable(name = "company_social_links", joinColumns = @JoinColumn(name = "company_id"))
    @Column(name = "social_link")
    private List<String> socialLinks;

    @ElementCollection
    @CollectionTable(name = "company_photos", joinColumns = @JoinColumn(name = "company_id"))
    // Expanded to hold massive image strings
    @Column(name = "photo_url", columnDefinition = "TEXT")
    private List<String> photoUrls;
}