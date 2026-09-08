package com.ft_transcendence.company_jobs.repositories;

import com.ft_transcendence.company_jobs.Entities.Member;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MemberRepository extends JpaRepository<Member, UUID> {
    List<Member> findByCompanyId(UUID companyId);

    Optional<Member> findByCompanyIdAndUserId(UUID companyId, UUID userId);
}
