package com.ft_transcendence.company_jobs.Entities;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.util.List;

@Entity
@Getter
@Setter
public class Company extends BaseEntity {

    private String name;
    @Column(columnDefinition = "TEXT")
    private String description;
    @Column(columnDefinition = "TEXT")
    private String logoUrl;
    @Column(columnDefinition = "TEXT")
    private String bio;
    @Column(columnDefinition = "TEXT")
    private String url;
    private String industry;
    private String employees;
    private String foundedDate;
    @ElementCollection
    @Column(columnDefinition = "TEXT")
    private List<String> socialLinks;
    @ElementCollection
    @Column(columnDefinition = "TEXT")
    private List<String> photoUrls;

    @Column(nullable = false)
    @JsonProperty("isComplete")
    private boolean isComplete = false;

    @JsonProperty("isComplete")
    public boolean isComplete() {
        return isComplete;
    }

    @JsonProperty("isComplete")
    public void setComplete(boolean isComplete) {
        this.isComplete = isComplete;
    }
}