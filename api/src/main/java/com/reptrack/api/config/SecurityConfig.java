package com.reptrack.api.config;

import java.nio.charset.StandardCharsets;
import java.util.List;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import com.reptrack.api.service.TokenService;

/**
 * Configuration de la sécurité : quelles routes sont publiques, comment on vérifie les jetons,
 * et comment on hache les mots de passe.
 */
@Configuration
public class SecurityConfig {

	/**
	 * La chaîne de filtres que traverse chaque requête HTTP avant d'arriver à un contrôleur.
	 */
	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http,
			JsonAuthenticationEntryPoint authenticationEntryPoint) throws Exception {
		http
				// Pas de protection CSRF : elle sert contre les cookies de session envoyés automatiquement
				// par un navigateur. Ici le jeton est envoyé explicitement dans un en-tête.
				.csrf(AbstractHttpConfigurer::disable)
				// CORS : applique les règles du bean corsConfigurationSource ci-dessous.
				.cors(Customizer.withDefaults())
				// Pas de session côté serveur : chaque requête porte son jeton (API "stateless").
				.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
				.authorizeHttpRequests(auth -> auth
						// Routes publiques : inscription et connexion, et la page d'erreur de Spring
						.requestMatchers("/api/auth/**", "/error").permitAll()
						// Documentation Swagger
						.requestMatchers("/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**").permitAll()
						// Tout le reste exige un jeton valide
						.anyRequest().authenticated())
				// Lit l'en-tête "Authorization: Bearer <jeton>" et vérifie le jeton avec le JwtDecoder ci-dessous.
				.oauth2ResourceServer(oauth2 -> oauth2
						.jwt(Customizer.withDefaults())
						.authenticationEntryPoint(authenticationEntryPoint))
				// Réponse JSON quand le jeton manque ou est invalide
				.exceptionHandling(exceptions -> exceptions.authenticationEntryPoint(authenticationEntryPoint));
		return http.build();
	}

	/**
	 * CORS (Cross-Origin Resource Sharing) : un navigateur bloque par défaut les appels d'une page
	 * vers un autre site que le sien. L'appli Expo lancée dans un navigateur (http://localhost:8081)
	 * doit donc être autorisée explicitement à appeler l'API (http://localhost:8080).
	 * Sur téléphone, il n'y a pas de navigateur : CORS ne s'applique pas.
	 */
	@Bean
	public CorsConfigurationSource corsConfigurationSource(
			@Value("${reptrack.cors.allowed-origins}") List<String> allowedOrigins) {
		CorsConfiguration configuration = new CorsConfiguration();
		configuration.setAllowedOrigins(allowedOrigins);
		configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE"));
		configuration.setAllowedHeaders(List.of("Authorization", "Content-Type"));
		// Permet au code JavaScript de lire l'en-tête Location renvoyé à la création d'une séance
		configuration.setExposedHeaders(List.of("Location"));
		UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
		source.registerCorsConfiguration("/api/**", configuration);
		return source;
	}

	/** BCrypt : hachage lent et salé, conçu pour les mots de passe. */
	@Bean
	public PasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}

	/** La clé secrète HMAC, construite à partir de JWT_SECRET. */
	@Bean
	public SecretKey jwtSecretKey(JwtProperties properties) {
		byte[] bytes = properties.secret().getBytes(StandardCharsets.UTF_8);
		if (bytes.length < 32) {
			// HS256 exige une clé d'au moins 256 bits (32 octets) : on refuse de démarrer sinon.
			throw new IllegalStateException("JWT_SECRET doit contenir au moins 32 caractères");
		}
		return new SecretKeySpec(bytes, "HmacSHA256");
	}

	/** Crée et signe les jetons (utilisé par TokenService à la connexion). */
	@Bean
	public JwtEncoder jwtEncoder(SecretKey jwtSecretKey) {
		return new NimbusJwtEncoder(new ImmutableSecret<>(jwtSecretKey));
	}

	/** Vérifie la signature, la date d'expiration et l'émetteur des jetons reçus. */
	@Bean
	public JwtDecoder jwtDecoder(SecretKey jwtSecretKey) {
		NimbusJwtDecoder decoder = NimbusJwtDecoder.withSecretKey(jwtSecretKey)
				.macAlgorithm(MacAlgorithm.HS256)
				.build();
		decoder.setJwtValidator(JwtValidators.createDefaultWithIssuer(TokenService.ISSUER));
		return decoder;
	}
}
