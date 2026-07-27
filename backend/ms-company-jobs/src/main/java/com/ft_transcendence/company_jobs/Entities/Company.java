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

    @Column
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

    @ElementCollection
    @CollectionTable(name = "company_photos", joinColumns = @JoinColumn(name = "company_id"))
    @Column(name = "photo_url")
    private List<String> photoUrls;
}