package com.ft_transcendence.company_jobs;

import com.ft_transcendence.company_jobs.Dtos.OfferDto;
import com.ft_transcendence.company_jobs.enums.Categories;
import com.ft_transcendence.company_jobs.enums.JobTypes;
import com.ft_transcendence.company_jobs.services.OfferService;
import net.datafaker.Faker;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.time.LocalDateTime;
import java.util.List;

@SpringBootApplication
public class CompanyJobApplication {
	public static void main(String[] args) {
		SpringApplication.run(CompanyJobApplication.class, args);
	}
//	@Bean
//	public CommandLineRunner commandLineRunner(OfferService offerService) {
//		return args -> {
//
//			Faker fake = new Faker();
//
//			for (int i = 0; i < 20; i++) {
//				OfferDto mockOfferDto = OfferDto.builder()
//						.offerTitle(fake.job().title())
//						.offerBio(fake.lorem().paragraph(2))
//						.jobType(fake.options().option(JobTypes.class))
//						.offerLocation(fake.address().city())
//						.offerEndsAt(LocalDateTime.now().plusDays(fake.number().numberBetween(5, 30)))
//						.offerRequirements(List.of(fake.job().keySkills(), fake.job().keySkills()))
//						.offerCategories(List.of(fake.options().option(Categories.class)))
//						.offerAdditions(List.of("Free " + fake.food().ingredient(), fake.options().option("Remote friendly", "MacBook Pro")))
//						.build();
//
//				offerService.createNewOffer(mockOfferDto);
//			}
//			System.out.println("✅ Successfully initialized 20 data records using Builder pattern!");
//		};
//	}
}
