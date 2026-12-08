package com.reptrack.api.config;

import static org.springframework.http.HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN;
import static org.springframework.http.HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS;
import static org.springframework.http.HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD;
import static org.springframework.http.HttpHeaders.ORIGIN;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;

import com.reptrack.api.IntegrationTest;

/**
 * Avant un appel "cross-origin", le navigateur envoie une requête OPTIONS (pré-vérification, ou "preflight")
 * pour demander à l'API si l'origine de la page est autorisée.
 */
class CorsTest extends IntegrationTest {

	@Test
	void preflightFromTheExpoWebAppIsAllowed() throws Exception {
		mockMvc.perform(options("/api/workouts")
				.header(ORIGIN, "http://localhost:8081")
				.header(ACCESS_CONTROL_REQUEST_METHOD, "GET")
				.header(ACCESS_CONTROL_REQUEST_HEADERS, "Authorization"))
				.andExpect(status().isOk())
				.andExpect(header().string(ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:8081"));
	}

	@Test
	void preflightFromAnUnknownSiteIsRejected() throws Exception {
		mockMvc.perform(options("/api/workouts")
				.header(ORIGIN, "https://site-inconnu.example.com")
				.header(ACCESS_CONTROL_REQUEST_METHOD, "GET"))
				.andExpect(status().isForbidden())
				.andExpect(header().doesNotExist(ACCESS_CONTROL_ALLOW_ORIGIN));
	}
}
