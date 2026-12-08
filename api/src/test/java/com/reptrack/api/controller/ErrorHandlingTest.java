package com.reptrack.api.controller;

import static org.hamcrest.Matchers.startsWith;
import static org.springframework.http.HttpHeaders.AUTHORIZATION;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import com.reptrack.api.IntegrationTest;

/**
 * Toutes les erreurs renvoient un JSON clair au format ProblemDetail, et la documentation est accessible.
 */
class ErrorHandlingTest extends IntegrationTest {

	private String token;

	@BeforeEach
	void setUp() throws Exception {
		token = registerNewUser();
	}

	@Test
	void missingTokenGivesAJson401() throws Exception {
		mockMvc.perform(get("/api/workouts"))
				.andExpect(status().isUnauthorized())
				.andExpect(header().string("WWW-Authenticate", startsWith("Bearer")))
				.andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
				.andExpect(jsonPath("$.status").value(401))
				.andExpect(jsonPath("$.detail").value("Authentification requise : jeton manquant"));
	}

	@Test
	void invalidTokenGivesAJson401() throws Exception {
		mockMvc.perform(get("/api/workouts").header(AUTHORIZATION, "Bearer pas.un.jeton"))
				.andExpect(status().isUnauthorized())
				.andExpect(jsonPath("$.detail").value("Jeton invalide ou expiré"));
	}

	@Test
	void malformedJsonIsABadRequest() throws Exception {
		mockMvc.perform(post("/api/workouts")
				.header(AUTHORIZATION, bearer(token))
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{ "date": "2026-13-45", "sets": [] }
						"""))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.detail", startsWith("Corps de la requête illisible")));
	}

	@Test
	void nonNumericIdIsABadRequest() throws Exception {
		mockMvc.perform(get("/api/workouts/abc").header(AUTHORIZATION, bearer(token)))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.detail").value("Valeur invalide pour « id » : abc"));
	}

	@Test
	void unknownRouteIsNotFound() throws Exception {
		mockMvc.perform(get("/api/route-inexistante").header(AUTHORIZATION, bearer(token)))
				.andExpect(status().isNotFound())
				.andExpect(jsonPath("$.detail").value("Route introuvable : GET /api/route-inexistante"));
	}

	@Test
	void unsupportedMethodIsMethodNotAllowed() throws Exception {
		mockMvc.perform(patch("/api/workouts/1").header(AUTHORIZATION, bearer(token)))
				.andExpect(status().isMethodNotAllowed())
				.andExpect(jsonPath("$.status").value(405));
	}

	@Test
	void apiDocumentationIsPublic() throws Exception {
		mockMvc.perform(get("/v3/api-docs"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.info.title").value("RepTrack API"))
				.andExpect(jsonPath("$.paths['/api/workouts']").exists());
	}
}
