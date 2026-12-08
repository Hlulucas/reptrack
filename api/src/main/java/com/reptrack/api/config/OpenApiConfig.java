package com.reptrack.api.config;

import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityScheme;

/**
 * Documentation de l'API (springdoc-openapi).
 * - http://localhost:8080/swagger-ui.html : interface pour lire et essayer les routes
 * - http://localhost:8080/v3/api-docs     : la description OpenAPI en JSON
 *
 * Le schéma "bearerAuth" ajoute un bouton "Authorize" dans Swagger UI pour coller son jeton JWT.
 * Par défaut, toutes les routes l'exigent (sauf celles annotées @SecurityRequirements vide).
 */
@Configuration
@OpenAPIDefinition(
		info = @Info(
				title = "RepTrack API",
				version = "1.0",
				description = "API de suivi de séances de callisthénie et de musculation"),
		security = @SecurityRequirement(name = "bearerAuth"))
@SecurityScheme(name = "bearerAuth", type = SecuritySchemeType.HTTP, scheme = "bearer", bearerFormat = "JWT")
public class OpenApiConfig {
}
