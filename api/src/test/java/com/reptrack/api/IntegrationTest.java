package com.reptrack.api;

import static org.springframework.http.HttpHeaders.AUTHORIZATION;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import com.jayway.jsonpath.JsonPath;
import com.reptrack.api.entity.Exercise;
import com.reptrack.api.repository.ExerciseRepository;

/**
 * Base commune des tests d'intégration.
 *
 * @SpringBootTest démarre toute l'application (sécurité, contrôleurs, services, base H2).
 * MockMvc simule des requêtes HTTP sans lancer de vrai serveur : elles traversent
 * les mêmes filtres de sécurité et les mêmes contrôleurs qu'en vrai.
 *
 * Les tests partagent la même base H2 : chacun crée donc ses propres utilisateurs
 * avec un email unique, pour ne pas dépendre des autres tests.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public abstract class IntegrationTest {

	protected static final String PASSWORD = "motdepasse123";

	@Autowired
	protected MockMvc mockMvc;

	@Autowired
	private ExerciseRepository exerciseRepository;

	/** Un email jamais utilisé, du type user-1b2c...@example.com (domaine réservé aux exemples). */
	protected String uniqueEmail() {
		return "user-" + UUID.randomUUID() + "@example.com";
	}

	/** Crée un compte avec cet email et renvoie son jeton. */
	protected String register(String email) throws Exception {
		String json = mockMvc.perform(post("/api/auth/register")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{ "email": "%s", "password": "%s", "displayName": "Testeur" }
						""".formatted(email, PASSWORD)))
				.andExpect(status().isCreated())
				.andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
		return JsonPath.read(json, "$.token");
	}

	/** Crée un nouvel utilisateur et renvoie son jeton. */
	protected String registerNewUser() throws Exception {
		return register(uniqueEmail());
	}

	/** Valeur de l'en-tête Authorization. */
	protected String bearer(String token) {
		return "Bearer " + token;
	}

	/** L'id d'un exercice du catalogue, à partir de son nom. */
	protected long exerciseId(String name) {
		return exerciseRepository.findAllByOrderByNameAsc().stream()
				.filter(exercise -> exercise.getName().equals(name))
				.map(Exercise::getId)
				.findFirst()
				.orElseThrow();
	}

	/** Crée une séance pour cet utilisateur et renvoie son id. */
	protected long createWorkout(String token, String json) throws Exception {
		String response = mockMvc.perform(post("/api/workouts")
				.header(AUTHORIZATION, bearer(token))
				.contentType(MediaType.APPLICATION_JSON)
				.content(json))
				.andExpect(status().isCreated())
				.andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
		return ((Number) JsonPath.read(response, "$.id")).longValue();
	}
}
