package com.ft_transcendence.company_jobs.repositories;

import com.ft_transcendence.company_jobs.Entities.Company;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CompanyRepository extends JpaRepository<Company, UUID> {
    Optional<Company> findByOwnerId(UUID ownerId);
    Optional<Company> findFirstByOwnerId(UUID ownerId);
    boolean existsByOwnerId(UUID ownerId);
    Optional<Company> findFirstByOwnerIdIsNull();
    Optional<Company> findTopByOrderByUpdatedAtDesc();
}