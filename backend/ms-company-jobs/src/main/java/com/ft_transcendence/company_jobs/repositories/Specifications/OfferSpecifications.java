package com.ft_transcendence.company_jobs.repositories.Specifications;

import com.ft_transcendence.company_jobs.Entities.Offer;
import org.springframework.data.jpa.domain.Specification;

public class OfferSpecifications {

    public static Specification<Offer> hasSearchKeyIn(String searchKey, String tableName){
        if (searchKey == null || searchKey.trim().isEmpty())
            return null;
        String pattern = "%" + searchKey.toLowerCase().trim() + "%";

        return ((root, query, criteriaBuilder)
                -> criteriaBuilder.or(
                    criteriaBuilder.like(criteriaBuilder.lower(root.get(tableName)), pattern)
                )
        );
    }
}
