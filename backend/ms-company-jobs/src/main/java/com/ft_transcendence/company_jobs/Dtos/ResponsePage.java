package com.ft_transcendence.company_jobs.Dtos;

import lombok.Builder;

import java.util.List;

@Builder
public record ResponsePage<T>(
        List<T> content,
        int currentPage,
        int totalPages,
        long totalItems,
        int pageSize,
        boolean hasNext,
        boolean hasPrevious ) {
}
