package com.ft_transcendence.company_jobs.Entities;

import jakarta.persistence.Entity;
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
    private String logoUrl;

}