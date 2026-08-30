package com.ft_transcendence.company_jobs;

import com.ft_transcendence.company_jobs.Dtos.ApplicationDto;
import com.ft_transcendence.company_jobs.Dtos.OfferDto;
import com.ft_transcendence.company_jobs.enums.ApplicationStatus;
import com.ft_transcendence.company_jobs.enums.Categories;
import com.ft_transcendence.company_jobs.enums.JobTypes;
import com.ft_transcendence.company_jobs.services.ApplicationService;
import com.ft_transcendence.company_jobs.services.OfferService;
import net.datafaker.Faker;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;


import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.repositories.CompanyRepository;
import com.ft_transcendence.company_jobs.services.CompanyService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@SpringBootApplication
public class CompanyJobApplication {
    public static void main(String[] args) {
        SpringApplication.run(CompanyJobApplication.class, args);
    }

    // @Bean
    // public CommandLineRunner commandLineRunner(CompanyService companyService, CompanyRepository companyRepository) {
    //     return args -> {
    //         System.out.println("Checking database state...");
            
    //         List<Company> existingCompanies = companyRepository.findAll();
    //         Company activeCompany;

    //         if (existingCompanies.isEmpty()) {
    //             System.out.println("default company data...");
    //             Company defaultCompany = new Company();
    //             defaultCompany.setName("test");
    //             defaultCompany.setDescription("description test");
    //             defaultCompany.setIndustry("tech");
    //             defaultCompany.setEmployees("1 - 50");
    //             defaultCompany.setFoundedDate("2021-07-31");
    //             activeCompany = companyService.createCompany(defaultCompany);
    //         } else {
    //             System.out.println("deja kayna");
    //             activeCompany = existingCompanies.get(0);
    //         }

    //         System.out.println(activeCompany.getId());
    //     };
    // }

    private static class MoroccanCity {
		String name;
		double lat;
		double lon;

		MoroccanCity(String name, double lat, double lon) {
			this.name = name;
			this.lat = lat;
			this.lon = lon;
		}
	}

//    	@Bean
//    public CommandLineRunner commandLineRunner(OfferService offerService) {
//        return args -> {
//
//            Faker fake = new Faker();
//
//            List<MoroccanCity> cities = List.of(
//                    new MoroccanCity("Casablanca", 33.5731, -7.5898),
//                    new MoroccanCity("Rabat", 34.0209, -6.8416),
//                    new MoroccanCity("Khouribga", 32.8810, -6.9063),
//                    new MoroccanCity("Tangier", 35.7595, -5.8340),
//                    new MoroccanCity("Marrakech", 31.6295, -7.9811),
//                    new MoroccanCity("Agadir", 30.4278, -9.5981),
//                    new MoroccanCity("Fes", 34.0331, -5.0003)
//            );
//
//            for (int i = 0; i < 20; i++) {
//                MoroccanCity randomCity = cities.get(fake.number().numberBetween(0, cities.size()));
//
//                OfferDto mockOfferDto = OfferDto.builder()
//                        .companyId(UUID.fromString("d9c8b162-0b07-46d4-bdc6-e8ced20f524a"))
//                        .offerTitle(fake.job().title())
//                        .offerBio(fake.lorem().paragraph(2))
//                        .jobType(fake.options().option(JobTypes.class))
//                        .offerCityName(randomCity.name)
//                        .latitude(randomCity.lat)
//                        .longitude(randomCity.lon)
//                        .offerEndsAt(LocalDateTime.now().plusDays(fake.number().numberBetween(5, 30)))
//                        .offerRequirements(List.of(fake.job().keySkills(), fake.job().keySkills()))
//                        .offerCategories(List.of(fake.options().option(Categories.class)))
//                        .offerAdditions(List.of("Free " + fake.food().ingredient(), fake.options().option("Remote friendly", "MacBook Pro")))
//                        .build();
//
//                offerService.createNewOffer(mockOfferDto);
//            }
//            System.out.println("✅ Successfully initialized 20 data records using Builder pattern!");
//        };
//    }
}
