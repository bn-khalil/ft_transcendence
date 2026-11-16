package com.ft_transcendence.company_jobs.repositories;

import com.ft_transcendence.company_jobs.Entities.Interview;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface InterviewRepository extends JpaRepository<Interview, UUID> {
    Interview findByApplicationId (UUID applicationId);
    boolean existsByApplicationId(UUID applicationId);
}
