package com.ft_transcendence.company_jobs.repositories;

import com.ft_transcendence.company_jobs.Entities.Member;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface MemberRepository extends JpaRepository<Member, UUID> {
}
