package com.ft_transcendence.company_jobs;

import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.repositories.CompanyRepository;
import com.ft_transcendence.company_jobs.services.CompanyService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.util.List;
import java.util.UUID;

@SpringBootApplication
public class CompanyJobApplication {
    public static void main(String[] args) {
        SpringApplication.run(CompanyJobApplication.class, args);
    }

    @Bean
    public CommandLineRunner commandLineRunner(CompanyService companyService, CompanyRepository companyRepository) {
        return args -> {
            System.out.println("Checking database state...");
            
            List<Company> existingCompanies = companyRepository.findAll();
            Company activeCompany;

            if (existingCompanies.isEmpty()) {
                System.out.println("default company data...");
                Company defaultCompany = new Company();
                defaultCompany.setName("test");
                defaultCompany.setDescription("description test");
                defaultCompany.setIndustry("tech");
                defaultCompany.setEmployees("1 - 50");
                defaultCompany.setFoundedDate("2021-07-31");
                activeCompany = companyService.createCompany(defaultCompany);
            } else {
                System.out.println("deja kayna");
                activeCompany = existingCompanies.get(0);
            }

            System.out.println(activeCompany.getId());
        };
    }
}
