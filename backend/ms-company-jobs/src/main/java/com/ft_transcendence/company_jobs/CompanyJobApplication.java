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


	// Static helper class to bundle real Moroccan cities with geographic coordinates
//	private static class MoroccanCity {
//		String name;
//		double lat;
//		double lon;
//
//		MoroccanCity(String name, double lat, double lon) {
//			this.name = name;
//			this.lat = lat;
//			this.lon = lon;
//		}
//	}
//
//	@Bean
//	public CommandLineRunner commandLineRunner(OfferService offerService) {
//		return args -> {
//
//			Faker fake = new Faker();
//
//			// Real cities list to support your spatial distance queries
//			List<MoroccanCity> cities = List.of(
//					new MoroccanCity("Khouribga", 32.8810, -6.9063),
//					new MoroccanCity("Casablanca", 33.5731, -7.5898),
//					new MoroccanCity("Rabat", 34.0209, -6.8416),
//					new MoroccanCity("Marrakesh", 31.6295, -7.9811),
//					new MoroccanCity("Tangier", 35.7595, -5.8340)
//			);
//
//			System.out.println("🌱 Seeding data with spatial coordinates directly from main application class...");
//
//			for (int i = 0; i < 20; i++) {
//				// Pick a random city from the array
//				MoroccanCity randomCity = cities.get(fake.number().numberBetween(0, cities.size()));
//
//				OfferDto mockOfferDto = OfferDto.builder()
//						.offerTitle(fake.job().title())
//						.offerBio(fake.lorem().paragraph(2))
//						.jobType(fake.options().option(JobTypes.class))
//
//						// Set the specific location text and double fields
//						.offerCityName(randomCity.name)
//						.latitude(randomCity.lat)
//						.longitude(randomCity.lon)
//
//						.offerEndsAt(LocalDateTime.now().plusDays(fake.number().numberBetween(5, 30)))
//						.offerRequirements(List.of(fake.job().keySkills(), fake.job().keySkills()))
//						.offerCategories(List.of(fake.options().option(Categories.class)))
//						.offerAdditions(List.of("Free " + fake.food().ingredient(), fake.options().option("Remote friendly", "MacBook Pro")))
//						.build();
//
//				offerService.createNewOffer(mockOfferDto);
//			}
//			System.out.println("✅ Successfully initialized 20 data records using Builder pattern with spatial coordinates!");
//		};
//	}
}
