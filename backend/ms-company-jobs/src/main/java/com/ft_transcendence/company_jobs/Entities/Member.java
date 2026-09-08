 package com.ft_transcendence.company_jobs.Entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.util.UUID;

@Entity
@Getter
@Setter
public class Member extends BaseEntity {

    private UUID userId;

    @ManyToOne
    @JsonIgnore
    private Company company;
}
