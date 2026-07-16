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

    public static Specification<Offer> hasSearchKeyInCollection(String searchKey, String collectionName) {
        if (searchKey == null || searchKey.trim().isEmpty()) {
            return null;
        }
        String pattern = "%" + searchKey.toLowerCase().trim() + "%";
        return (root, query, cb) -> {
            query.distinct(true);
            return cb.like(cb.lower(root.join(collectionName, jakarta.persistence.criteria.JoinType.LEFT).as(String.class)), pattern);
        };
    }
}
