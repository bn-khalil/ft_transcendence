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

    private String name;
    private String description;

    @Column(columnDefinition = "TEXT")
    private String logoUrl;

    private String bio;
    private String url;
    private String companyTeam;

    @ElementCollection
    // @ElementCollection
    @CollectionTable(name = "company_social_links", joinColumns = @JoinColumn(name = "company_id"))
    private List<String> socialLinks;

    @ElementCollection
    @CollectionTable(name = "company_photos", joinColumns = @JoinColumn(name = "company_id"))
    private List<String> photoUrls;

    private String industry;
    private String employees;
    private String foundedDate;
}