package com.reptrack.api.controller;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.http.HttpHeaders.AUTHORIZATION;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import com.reptrack.api.IntegrationTest;

/**
 * Catalogue d'exercices et CRUD des séances pour un utilisateur.
 */
class WorkoutControllerTest extends IntegrationTest {

	private String token;
	private long pullUps;
	private long plank;

	@BeforeEach
	void setUp() throws Exception {
		token = registerNewUser();
		pullUps = exerciseId("Tractions");
		plank = exerciseId("Gainage");
	}

	@Test
	void exerciseCatalogIsAvailableToConnectedUsers() throws Exception {
		mockMvc.perform(get("/api/exercises").header(AUTHORIZATION, bearer(token)))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", hasSize(38)))
				.andExpect(jsonPath("$[?(@.name == 'Gainage')].type").value(contains("DURATION")))
				.andExpect(jsonPath("$[?(@.name == 'Front lever')].category").value(contains("Figures")));
	}

	@Test
	void workoutRoutesRequireAToken() throws Exception {
		mockMvc.perform(get("/api/exercises")).andExpect(status().isUnauthorized());
		mockMvc.perform(get("/api/workouts")).andExpect(status().isUnauthorized());
	}

	@Test
	void createsAWorkoutWithItsSets() throws Exception {
		mockMvc.perform(post("/api/workouts")
				.header(AUTHORIZATION, bearer(token))
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{
						  "date": "2026-12-07",
						  "notes": "  Séance dos  ",
						  "sets": [
						    { "exerciseId": %d, "reps": 8 },
						    { "exerciseId": %d, "reps": 5, "weightKg": 12.5 },
						    { "exerciseId": %d, "durationSeconds": 60 }
						  ]
						}
						""".formatted(pullUps, pullUps, plank)))
				.andExpect(status().isCreated())
				.andExpect(header().string("Location", startsWith("/api/workouts/")))
				.andExpect(jsonPath("$.date").value("2026-12-07"))
				.andExpect(jsonPath("$.notes").value("Séance dos"))
				.andExpect(jsonPath("$.sets", hasSize(3)))
				.andExpect(jsonPath("$.sets[1].exerciseName").value("Tractions"))
				.andExpect(jsonPath("$.sets[1].weightKg").value(12.5))
				.andExpect(jsonPath("$.sets[2].durationSeconds").value(60));
	}

	@Test
	void listsMyWorkoutsMostRecentFirst() throws Exception {
		createWorkout(token, oneSet("2026-11-01", pullUps, 10));
		createWorkout(token, oneSet("2026-12-01", pullUps, 12));

		mockMvc.perform(get("/api/workouts").header(AUTHORIZATION, bearer(token)))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", hasSize(2)))
				.andExpect(jsonPath("$[0].date").value("2026-12-01"))
				.andExpect(jsonPath("$[0].setCount").value(1))
				.andExpect(jsonPath("$[0].exerciseNames[0]").value("Tractions"));
	}

	@Test
	void updateReplacesDateNotesAndAllSets() throws Exception {
		long id = createWorkout(token, oneSet("2026-12-01", pullUps, 10));

		mockMvc.perform(put("/api/workouts/" + id)
				.header(AUTHORIZATION, bearer(token))
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{ "date": "2026-12-02", "notes": "Modifiée",
						  "sets": [ { "exerciseId": %d, "durationSeconds": 90 }, { "exerciseId": %d, "durationSeconds": 45 } ] }
						""".formatted(plank, plank)))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.date").value("2026-12-02"))
				.andExpect(jsonPath("$.notes").value("Modifiée"))
				.andExpect(jsonPath("$.sets", hasSize(2)))
				.andExpect(jsonPath("$.sets[0].exerciseName").value("Gainage"));

		// Relire la séance confirme que les anciennes séries ont disparu
		mockMvc.perform(get("/api/workouts/" + id).header(AUTHORIZATION, bearer(token)))
				.andExpect(jsonPath("$.sets", hasSize(2)))
				.andExpect(jsonPath("$.sets[0].durationSeconds").value(90));
	}

	@Test
	void deleteRemovesTheWorkout() throws Exception {
		long id = createWorkout(token, oneSet("2026-12-01", pullUps, 10));

		mockMvc.perform(delete("/api/workouts/" + id).header(AUTHORIZATION, bearer(token)))
				.andExpect(status().isNoContent());
		mockMvc.perform(get("/api/workouts/" + id).header(AUTHORIZATION, bearer(token)))
				.andExpect(status().isNotFound())
				.andExpect(jsonPath("$.detail").value("Séance introuvable"));
	}

	// ---------- Données invalides ----------

	@Test
	void rejectsAWorkoutWithoutDateOrSets() throws Exception {
		mockMvc.perform(post("/api/workouts")
				.header(AUTHORIZATION, bearer(token))
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{ "sets": [] }
						"""))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.errors.date").exists())
				.andExpect(jsonPath("$.errors.sets").exists());
	}

	@Test
	void rejectsInvalidValuesInASet() throws Exception {
		mockMvc.perform(post("/api/workouts")
				.header(AUTHORIZATION, bearer(token))
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{ "date": "2026-12-01", "sets": [ { "exerciseId": %d, "reps": -3, "weightKg": 1.234 } ] }
						""".formatted(pullUps)))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.errors['sets[0].reps']").exists())
				.andExpect(jsonPath("$.errors['sets[0].weightKg']").exists());
	}

	@Test
	void rejectsADurationForAnExerciseMeasuredInReps() throws Exception {
		mockMvc.perform(post("/api/workouts")
				.header(AUTHORIZATION, bearer(token))
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{ "date": "2026-12-01", "sets": [ { "exerciseId": %d, "durationSeconds": 30 } ] }
						""".formatted(pullUps)))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.detail").value("Série 1 (Tractions) : indiquer un nombre de répétitions, sans durée"));
	}

	@Test
	void rejectsAnUnknownExercise() throws Exception {
		mockMvc.perform(post("/api/workouts")
				.header(AUTHORIZATION, bearer(token))
				.contentType(MediaType.APPLICATION_JSON)
				.content(oneSet("2026-12-01", 999_999, 5)))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.detail").value("Exercice introuvable : 999999"));
	}

	/** Corps JSON d'une séance avec une seule série en répétitions. */
	private String oneSet(String date, long exerciseId, int reps) {
		return """
				{ "date": "%s", "sets": [ { "exerciseId": %d, "reps": %d } ] }
				""".formatted(date, exerciseId, reps);
	}
}
