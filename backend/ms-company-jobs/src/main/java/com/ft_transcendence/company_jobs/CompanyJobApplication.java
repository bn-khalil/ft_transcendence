package com.ft_transcendence.company_jobs;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import com.ft_transcendence.company_jobs.Dtos.OfferDto;
import com.ft_transcendence.company_jobs.enums.Categories;
import com.ft_transcendence.company_jobs.enums.JobTypes;
import com.ft_transcendence.company_jobs.services.OfferService;
import net.datafaker.Faker;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;


import com.ft_transcendence.company_jobs.Entities.Company;
import com.ft_transcendence.company_jobs.repositories.CompanyRepository;
import com.ft_transcendence.company_jobs.repositories.OfferRepository;

import java.time.LocalDateTime;
import java.util.List;

@SpringBootApplication
public class CompanyJobApplication {
    public static void main(String[] args) {
        SpringApplication.run(CompanyJobApplication.class, args);
    }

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

  	@Bean
  @ConditionalOnProperty(name = "hirepath.seed-demo-offers", havingValue = "true")
  public CommandLineRunner commandLineRunner(OfferService offerService, CompanyRepository companyRepository, OfferRepository offerRepository) {
      return args -> {

        if (offerRepository.count() > 0) {
            System.out.println("Seeder skipped: offers already exist.");
            return;
        }


           List<Company> existingCompanies = companyRepository.findAll();
           Company activeCompany = existingCompanies.isEmpty()
                   ? companyRepository.save(new Company())
                   : existingCompanies.get(0);

          Faker fake = new Faker();

          List<MoroccanCity> cities = List.of(
                  new MoroccanCity("Casablanca", 33.5731, -7.5898),
                  new MoroccanCity("Rabat", 34.0209, -6.8416),
                  new MoroccanCity("Khouribga", 32.8810, -6.9063),
                  new MoroccanCity("Tangier", 35.7595, -5.8340),
                  new MoroccanCity("Marrakech", 31.6295, -7.9811),
                  new MoroccanCity("Agadir", 30.4278, -9.5981),
                  new MoroccanCity("Fes", 34.0331, -5.0003)
          );

          for (int i = 0; i < 20; i++) {
              MoroccanCity randomCity = cities.get(fake.number().numberBetween(0, cities.size()));

              OfferDto mockOfferDto = OfferDto.builder()
                      .companyId(activeCompany.getId())
                      .offerTitle(fake.job().title())
                      .offerBio(fake.lorem().paragraph(2))
                      .jobType(fake.options().option(JobTypes.class))
                      .offerCityName(randomCity.name)
                      .latitude(randomCity.lat)
                      .longitude(randomCity.lon)
                      .offerEndsAt(LocalDateTime.now().plusDays(fake.number().numberBetween(5, 30)))
                      .offerRequirements(List.of(fake.job().keySkills(), fake.job().keySkills()))
                      .offerCategories(List.of(fake.options().option(Categories.class)))
                      .offerAdditions(List.of("Free " + fake.food().ingredient(), fake.options().option("Remote friendly", "MacBook Pro")))
                      .build();

              offerService.createNewOffer(mockOfferDto, activeCompany.getId());
          }
          System.out.println("✅ Successfully initialized 20 data records using Builder pattern!");
      };
  }
}
