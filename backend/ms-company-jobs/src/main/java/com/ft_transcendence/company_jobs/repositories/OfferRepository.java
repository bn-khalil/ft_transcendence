package com.ft_transcendence.company_jobs.repositories;

import com.ft_transcendence.company_jobs.Entities.Offer;
import com.ft_transcendence.company_jobs.enums.Categories;
import com.ft_transcendence.company_jobs.enums.JobTypes;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

// @Repository
public interface OfferRepository extends JpaRepository<Offer, UUID>, JpaSpecificationExecutor<Offer> {
    @Query("""
    SELECT o FROM Offer o
    WHERE (:hasSearch = false OR (
        LOWER(o.offerTitle) LIKE LOWER(:pattern)
        OR LOWER(o.offerBio) LIKE LOWER(:pattern)
        OR EXISTS (SELECT 1 FROM o.offerRequirements req WHERE LOWER(req) LIKE LOWER(:pattern))
        OR EXISTS (SELECT 1 FROM o.offerCategories cat WHERE LOWER(cat) LIKE LOWER(:pattern))
        OR EXISTS (SELECT 1 FROM o.offerAdditions addit WHERE LOWER(addit) LIKE LOWER(:pattern))
    ))
    AND (:jobType IS NULL OR o.offerJobType = :jobType)
    AND (:categories IS NULL OR EXISTS (
            SELECT 1 FROM o.offerCategories oc WHERE oc IN :categories
        ))
    ORDER BY 
        CASE 
            WHEN :hasSearch = true AND LOWER(o.offerTitle) LIKE LOWER(:pattern) THEN 1
            WHEN :hasSearch = true AND LOWER(o.offerBio) LIKE LOWER(:pattern) THEN 2
            WHEN :hasSearch = true AND EXISTS (SELECT 1 FROM o.offerCategories cat WHERE LOWER(cat) LIKE LOWER(:pattern)) THEN 3
            WHEN :hasSearch = true AND EXISTS (SELECT 1 FROM o.offerRequirements req WHERE LOWER(req) LIKE LOWER(:pattern)) THEN 4
            WHEN :hasSearch = true AND EXISTS (SELECT 1 FROM o.offerAdditions addit WHERE LOWER(addit) LIKE LOWER(:pattern)) THEN 5
            ELSE 6
        END ASC,
            
        CASE 
            WHEN :userLon = 0.0 AND :userLat = 0.0 THEN 0.0
            ELSE ST_DistanceSphere(o.offerLocation, ST_SetSRID(ST_MakePoint(:userLon, :userLat), 4326))
        END ASC,
        o.createdAt DESC
    """)
    Page<Offer> searchOffers(
            @Param("hasSearch") boolean hasSearch,
            @Param("pattern") String pattern,
            @Param("jobType") JobTypes jobType,
            @Param("categories") List<Categories> categories,
            @Param("userLon") Double longitude,
            @Param("userLat") Double latitude,
            Pageable pageable);
}
