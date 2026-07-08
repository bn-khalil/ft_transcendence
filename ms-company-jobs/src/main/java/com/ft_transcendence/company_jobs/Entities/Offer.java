package com.ft_transcendence.company_jobs.Entities;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

@Setter
@Getter
@Builder
@Entity
@Table(name = "offers")
@AllArgsConstructor
public class Offer extends BaseEntity{
}
