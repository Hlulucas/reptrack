package com.reptrack.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

/**
 * Point d'entrée de l'API.
 * @SpringBootApplication active l'auto-configuration et la recherche des classes annotées
 * (@RestController, @Service, @Configuration...) dans ce package et ses sous-packages.
 * @ConfigurationPropertiesScan active les classes @ConfigurationProperties (ex. JwtProperties).
 */
@SpringBootApplication
@ConfigurationPropertiesScan
public class RepTrackApplication {

	public static void main(String[] args) {
		SpringApplication.run(RepTrackApplication.class, args);
	}

}
