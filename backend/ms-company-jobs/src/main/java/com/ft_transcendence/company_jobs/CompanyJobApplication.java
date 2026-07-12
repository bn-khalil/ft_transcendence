package com.ft_transcendence.company_jobs;

import com.ft_transcendence.company_jobs.Dtos.OfferDto;
import com.ft_transcendence.company_jobs.enums.JobTypes;
import com.ft_transcendence.company_jobs.services.OfferService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.time.LocalDateTime;

@SpringBootApplication
public class CompanyJobApplication {
	public static void main(String[] args) {
		SpringApplication.run(CompanyJobApplication.class, args);
	}

//	@Bean
//	public CommandLineRunner commandLineRunner(OfferService offerService) {
//
//		return args -> {
//
//		};
//	}
}
