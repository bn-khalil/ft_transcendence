package com.ft_transcendence.company_jobs.Entities;

import com.ft_transcendence.company_jobs.enums.Categories;
import com.ft_transcendence.company_jobs.enums.JobTypes;
import jakarta.persistence.*;
import lombok.*;
import org.locationtech.jts.geom.Point;

import java.time.LocalDateTime;
import java.util.List;

@Setter
@Getter
@Builder
@Entity
@Table(name = "offers")
@AllArgsConstructor
@NoArgsConstructor
public class Offer extends BaseEntity{

    @Column(nullable = false, length = 160)
    private String offerTitle;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String offerBio;

    @Column(nullable = false)
    private String offerCityName;

    @Column(columnDefinition = "geometry(Point, 4326)")
    private Point offerLocation;

    @ManyToOne // in production should be nullable
    private Company company;

    @OneToMany(mappedBy = "offer", fetch = FetchType.LAZY, cascade = CascadeType.REMOVE)
    private List<Application> applications;

    @ElementCollection
    @CollectionTable(name = "offer_resposibilities", joinColumns = @JoinColumn(name = "offer_id"))
    @Column(length = 500)
    private List<String> offerResponsibilities;

    @ElementCollection
    @CollectionTable(name = "offer_additions", joinColumns = @JoinColumn(name = "offer_id"))
    @Column(length = 500)
    private List<String> offerAdditions;

    @ElementCollection
    @CollectionTable(name = "offer_requirements", joinColumns = @JoinColumn(name = "offer_id"))
    @Column(length = 500)
    private List<String> offerRequirements;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    @ElementCollection
    @CollectionTable(name = "offer_categories", joinColumns = @JoinColumn(name = "offer_id"))
    private List<Categories> offerCategories;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private JobTypes offerJobType;

    @Column
    private LocalDateTime offerEndsAt;

}
