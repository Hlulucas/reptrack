package com.reptrack.api.controller;

import static org.springframework.http.HttpHeaders.AUTHORIZATION;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;

import com.reptrack.api.IntegrationTest;

/**
 * Inscription, connexion, et vérification des jetons sur une route protégée (GET /api/me).
 */
class AuthControllerTest extends IntegrationTest {

	@Autowired
	private JwtEncoder jwtEncoder;

	// ---------- Inscription ----------

	@Test
	void registerCreatesAccountAndReturnsToken() throws Exception {
		String email = uniqueEmail();

		mockMvc.perform(post("/api/auth/register")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{ "email": "  %s ", "password": "%s", "displayName": " Alice " }
						""".formatted(email.toUpperCase(), PASSWORD)))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.token").isNotEmpty())
				.andExpect(jsonPath("$.user.email").value(email)) // espaces retirés, minuscules
				.andExpect(jsonPath("$.user.displayName").value("Alice"))
				.andExpect(jsonPath("$.user.passwordHash").doesNotExist()); // jamais renvoyé
	}

	@Test
	void registerRefusesAnEmailAlreadyUsed() throws Exception {
		String email = uniqueEmail();
		register(email);

		mockMvc.perform(post("/api/auth/register")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{ "email": "%s", "password": "%s", "displayName": "Copie" }
						""".formatted(email, PASSWORD)))
				.andExpect(status().isConflict())
				.andExpect(jsonPath("$.detail").value("Un compte existe déjà avec cet email"));
	}

	@Test
	void registerRejectsInvalidData() throws Exception {
		mockMvc.perform(post("/api/auth/register")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{ "email": "pas-un-email", "password": "court", "displayName": "" }
						"""))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.errors.email").exists())
				.andExpect(jsonPath("$.errors.password").exists())
				.andExpect(jsonPath("$.errors.displayName").exists());
	}

	// ---------- Connexion ----------

	@Test
	void loginReturnsTokenWithGoodCredentials() throws Exception {
		String email = uniqueEmail();
		register(email);

		mockMvc.perform(post("/api/auth/login")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{ "email": "%s", "password": "%s" }
						""".formatted(email, PASSWORD)))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.token").isNotEmpty())
				.andExpect(jsonPath("$.user.email").value(email));
	}

	@Test
	void loginRefusesWrongPassword() throws Exception {
		String email = uniqueEmail();
		register(email);

		mockMvc.perform(post("/api/auth/login")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{ "email": "%s", "password": "mauvais-mot-de-passe" }
						""".formatted(email)))
				.andExpect(status().isUnauthorized())
				.andExpect(jsonPath("$.detail").value("Email ou mot de passe incorrect"));
	}

	@Test
	void loginGivesTheSameAnswerForUnknownEmail() throws Exception {
		mockMvc.perform(post("/api/auth/login")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{ "email": "%s", "password": "%s" }
						""".formatted(uniqueEmail(), PASSWORD)))
				.andExpect(status().isUnauthorized())
				.andExpect(jsonPath("$.detail").value("Email ou mot de passe incorrect"));
	}

	// ---------- Jetons ----------

	@Test
	void meReturnsTheConnectedUser() throws Exception {
		String email = uniqueEmail();
		String token = register(email);

		mockMvc.perform(get("/api/me").header(AUTHORIZATION, bearer(token)))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.email").value(email));
	}

	@Test
	void meRequiresAToken() throws Exception {
		mockMvc.perform(get("/api/me"))
				.andExpect(status().isUnauthorized());
	}

	@Test
	void meRejectsATokenWhoseContentWasModified() throws Exception {
		String token = registerNewUser();
		// Attaque : on remplace l'id de l'utilisateur dans le contenu du jeton pour se faire passer
		// pour l'utilisateur 1, en gardant la signature d'origine.
		String[] parts = token.split("\\.");
		String payload = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
		String forgedPayload = payload.replaceFirst("\"sub\":\"\\d+\"", "\"sub\":\"1\"");
		String forged = parts[0] + "."
				+ Base64.getUrlEncoder().withoutPadding().encodeToString(forgedPayload.getBytes(StandardCharsets.UTF_8))
				+ "." + parts[2];

		mockMvc.perform(get("/api/me").header(AUTHORIZATION, bearer(forged)))
				.andExpect(status().isUnauthorized());
	}

	@Test
	void meRejectsAnExpiredToken() throws Exception {
		Instant twoHoursAgo = Instant.now().minus(Duration.ofHours(2));
		String expired = createToken("reptrack-api", twoHoursAgo, twoHoursAgo.plus(Duration.ofHours(1)));

		mockMvc.perform(get("/api/me").header(AUTHORIZATION, bearer(expired)))
				.andExpect(status().isUnauthorized());
	}

	@Test
	void meRejectsATokenFromAnotherIssuer() throws Exception {
		Instant now = Instant.now();
		String foreign = createToken("autre-application", now, now.plus(Duration.ofHours(1)));

		mockMvc.perform(get("/api/me").header(AUTHORIZATION, bearer(foreign)))
				.andExpect(status().isUnauthorized());
	}

	/** Fabrique un jeton signé avec la bonne clé, mais avec l'émetteur et les dates choisis. */
	private String createToken(String issuer, Instant issuedAt, Instant expiresAt) {
		JwtClaimsSet claims = JwtClaimsSet.builder()
				.issuer(issuer)
				.issuedAt(issuedAt)
				.expiresAt(expiresAt)
				.subject("1")
				.build();
		JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
		return jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
	}
}
