package com.ft_transcendence.company_jobs.Entities;

import java.util.List;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "companies")
@Getter
@Setter
public class Company extends BaseEntity {

    @Column(nullable = false)
    private String name;

    @Column(length = 2000)
    private String description;

    @Column(columnDefinition = "TEXT")
    private String logoUrl;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(length = 1000)
    private String url;

    // @Column(columnDefinition = "TEXT")
    // private String companyOffers;

    @Column(columnDefinition = "TEXT")
    private String companyTeam;

    @ElementCollection
    @CollectionTable(name = "company_social_links", joinColumns = @JoinColumn(name = "company_id"))
    private List<String> socialLinks;

    @ElementCollection
    @CollectionTable(name = "company_photos", joinColumns = @JoinColumn(name = "company_id"))
    @Column(name = "photo_url", columnDefinition = "TEXT") 
    private List<String> photoUrls;

    @Column
    private String industry;

    @Column
    private String employees;

    @Column
    private String foundedDate;
}
