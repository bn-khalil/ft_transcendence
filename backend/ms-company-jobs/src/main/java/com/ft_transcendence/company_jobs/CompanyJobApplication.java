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

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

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

//	@Bean
//	public CommandLineRunner commandLineRunner(ApplicationService applicationService) {
//		return args -> {
//			ApplicationDto applicationDto = ApplicationDto.builder()
//					.offerId(UUID.fromString("7f4e9184-2e6c-48c8-b572-c5df0cb32115")) // Valid UUID for Offer
//					.userId(UUID.fromString("7f4e9184-2e6c-48c8-b572-c5df0cb32115"))  // Valid UUID for User
//					.reviewProcess(ApplicationStatus.IN_REVIEW) // Assuming INITIAL_REVIEW is an enum constant
//					.applicationEmail("developer.candidate@gmail.com")
//					.applicationPhone("+212612345678")
//					.applicationUrls(List.of(
//							"https://github.com/candidate-profile",
//							"https://linkedin.com/in/candidate-profile"
//					))
//					.build();
//			applicationService.createNewApplication(applicationDto);
//		};
//	}
}
