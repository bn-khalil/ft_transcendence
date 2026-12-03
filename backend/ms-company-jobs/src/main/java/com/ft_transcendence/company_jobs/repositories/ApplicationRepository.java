package com.ft_transcendence.company_jobs.repositories;

import com.ft_transcendence.company_jobs.Dtos.ApplicationCompanyDto;
import com.ft_transcendence.company_jobs.Dtos.ApplicationResDto;
import com.ft_transcendence.company_jobs.Entities.Application;
import com.ft_transcendence.company_jobs.Entities.Offer;
import com.ft_transcendence.company_jobs.enums.ApplicationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, UUID> {
    Page<Application> findAllByOffer(Offer offer, Pageable pageable);

    @Query("""
        SELECT 
            new com.ft_transcendence.company_jobs.Dtos.ApplicationCompanyDto(
                co.name,
                co.logoUrl,
                of.offerTitle,
                ap.createdAt,
                ap.reviewProcess,
                of.id,
                co.id,
                ap.id
            )
        FROM Application AS ap
        JOIN Offer AS of ON of = ap.offer
        JOIN Company AS co ON co = ap.company
        WHERE ap.userId = :userId
        AND (:status IS NULL OR :status = ap.reviewProcess )
        ORDER BY ap.createdAt DESC 
    """)
    Page<ApplicationCompanyDto> findAllByUserId(@Param("userId") UUID userId, @Param("status") ApplicationStatus status, Pageable pageable);

    @Query("""
        SELECT new com.ft_transcendence.company_jobs.Dtos.ApplicationResDto(
                of.offerTitle,
                ap.createdAt,
                ap.reviewProcess,
                of.id,
                co.id,
                ap.id,
                ap.fullName
        )
        FROM Application AS ap
        JOIN Company as co ON co = ap.company
        JOIN Offer as of ON of = ap.offer
        WHERE ap.company.id = :companyId
        AND (:status IS NULL OR :status = ap.reviewProcess)
        AND (:hasSearch = false OR (
            LOWER(ap.fullName) LIKE LOWER(:pattern)
            OR LOWER(of.offerTitle) LIKE LOWER(:pattern)
        ))
        ORDER BY ap.createdAt DESC
    """)
    Page<ApplicationResDto> findAllByCompanyId(
            @Param("companyId") UUID companyId,
            @Param("status") ApplicationStatus status,
            @Param("hasSearch") boolean hasSearch,
            @Param("pattern") String pattern,
            Pageable pageable);

    boolean existsByUserIdAndOffer(UUID userId, Offer offer);

    List<Application> findAllByUserId(UUID userId);
}
