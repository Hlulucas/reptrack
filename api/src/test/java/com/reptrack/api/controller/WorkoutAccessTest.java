package com.reptrack.api.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.http.HttpHeaders.AUTHORIZATION;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import com.reptrack.api.IntegrationTest;

/**
 * La règle la plus importante : un utilisateur ne peut jamais voir ni modifier les séances d'un autre.
 * Alice crée une séance ; Bob, connecté avec son propre jeton, essaie d'y accéder de toutes les façons.
 */
class WorkoutAccessTest extends IntegrationTest {

	private String aliceToken;
	private String bobToken;
	private long aliceWorkoutId;
	private long pullUps;

	@BeforeEach
	void setUp() throws Exception {
		aliceToken = registerNewUser();
		bobToken = registerNewUser();
		pullUps = exerciseId("Tractions");
		aliceWorkoutId = createWorkout(aliceToken, """
				{ "date": "2026-12-01", "notes": "Séance d'Alice", "sets": [ { "exerciseId": %d, "reps": 10 } ] }
				""".formatted(pullUps));
	}

	@Test
	void bobDoesNotSeeAliceWorkoutsInHisList() throws Exception {
		mockMvc.perform(get("/api/workouts").header(AUTHORIZATION, bearer(bobToken)))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", hasSize(0)));
	}

	@Test
	void bobCannotReadAliceWorkout() throws Exception {
		mockMvc.perform(get("/api/workouts/" + aliceWorkoutId).header(AUTHORIZATION, bearer(bobToken)))
				.andExpect(status().isNotFound());
	}

	@Test
	void bobCannotUpdateAliceWorkout() throws Exception {
		mockMvc.perform(put("/api/workouts/" + aliceWorkoutId)
				.header(AUTHORIZATION, bearer(bobToken))
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{ "date": "2026-12-02", "notes": "Modifiée par Bob", "sets": [ { "exerciseId": %d, "reps": 1 } ] }
						""".formatted(pullUps)))
				.andExpect(status().isNotFound());

		assertAliceWorkoutIsIntact();
	}

	@Test
	void bobCannotDeleteAliceWorkout() throws Exception {
		mockMvc.perform(delete("/api/workouts/" + aliceWorkoutId).header(AUTHORIZATION, bearer(bobToken)))
				.andExpect(status().isNotFound());

		assertAliceWorkoutIsIntact();
	}

	@Test
	void aliceWorkoutDoesNotCountInBobStats() throws Exception {
		mockMvc.perform(get("/api/stats/summary").header(AUTHORIZATION, bearer(bobToken)))
				.andExpect(jsonPath("$.totalWorkouts").value(0))
				.andExpect(jsonPath("$.totalSets").value(0));
		mockMvc.perform(get("/api/stats/exercises/" + pullUps).header(AUTHORIZATION, bearer(bobToken)))
				.andExpect(jsonPath("$.sessionCount").value(0))
				.andExpect(jsonPath("$.bestSet").doesNotExist());
	}

	private void assertAliceWorkoutIsIntact() throws Exception {
		mockMvc.perform(get("/api/workouts/" + aliceWorkoutId).header(AUTHORIZATION, bearer(aliceToken)))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.notes").value("Séance d'Alice"))
				.andExpect(jsonPath("$.sets[0].reps").value(10));
	}
}
