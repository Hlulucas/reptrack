package com.reptrack.api.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.http.HttpHeaders.AUTHORIZATION;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.reptrack.api.IntegrationTest;

/**
 * Résumé et progression, à travers l'API.
 * (Les règles de la meilleure série sont testées en détail dans StatsServiceTest.)
 */
class StatsControllerTest extends IntegrationTest {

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
	void summaryIsEmptyForANewUser() throws Exception {
		mockMvc.perform(get("/api/stats/summary").header(AUTHORIZATION, bearer(token)))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.totalWorkouts").value(0))
				.andExpect(jsonPath("$.workoutsThisWeek").value(0))
				.andExpect(jsonPath("$.totalSets").value(0))
				.andExpect(jsonPath("$.lastWorkoutDate").doesNotExist());
	}

	@Test
	void summaryCountsWorkoutsSetsAndThisWeek() throws Exception {
		LocalDate today = LocalDate.now();
		createWorkout(token, """
				{ "date": "%s", "sets": [ { "exerciseId": %d, "reps": 8 }, { "exerciseId": %d, "reps": 7 } ] }
				""".formatted(today.minusDays(30), pullUps, pullUps));
		createWorkout(token, """
				{ "date": "%s", "sets": [ { "exerciseId": %d, "durationSeconds": 60 } ] }
				""".formatted(today, plank));

		mockMvc.perform(get("/api/stats/summary").header(AUTHORIZATION, bearer(token)))
				.andExpect(jsonPath("$.totalWorkouts").value(2))
				.andExpect(jsonPath("$.workoutsThisWeek").value(1))
				.andExpect(jsonPath("$.totalSets").value(3))
				.andExpect(jsonPath("$.lastWorkoutDate").value(today.toString()));
	}

	@Test
	void progressGivesBestSetAndVolumePerSession() throws Exception {
		createWorkout(token, """
				{ "date": "2026-11-01", "sets": [ { "exerciseId": %d, "reps": 8 }, { "exerciseId": %d, "reps": 7 } ] }
				""".formatted(pullUps, pullUps));
		createWorkout(token, """
				{ "date": "2026-11-08", "sets": [ { "exerciseId": %d, "reps": 10 }, { "exerciseId": %d, "reps": 5, "weightKg": 10 } ] }
				""".formatted(pullUps, pullUps));

		mockMvc.perform(get("/api/stats/exercises/" + pullUps).header(AUTHORIZATION, bearer(token)))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.exercise.name").value("Tractions"))
				.andExpect(jsonPath("$.sessionCount").value(2))
				.andExpect(jsonPath("$.bestSet.reps").value(5))
				.andExpect(jsonPath("$.bestSet.weightKg").value(10))
				.andExpect(jsonPath("$.bestSet.date").value("2026-11-08"))
				.andExpect(jsonPath("$.sessions", hasSize(2)))
				.andExpect(jsonPath("$.sessions[0].volume").value(15))
				.andExpect(jsonPath("$.sessions[1].volume").value(15))
				.andExpect(jsonPath("$.sessions[1].maxWeightKg").value(10));
	}

	@Test
	void recordsAreEmptyForANewUser() throws Exception {
		mockMvc.perform(get("/api/stats/records").header(AUTHORIZATION, bearer(token)))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", hasSize(0)));
	}

	@Test
	void recordsGiveOneBestSetPerExerciseOfTheUserOnly() throws Exception {
		createWorkout(token, """
				{ "date": "2026-11-01", "sets": [ { "exerciseId": %d, "durationSeconds": 90 }, { "exerciseId": %d, "reps": 8 } ] }
				""".formatted(plank, pullUps));
		createWorkout(token, """
				{ "date": "2026-11-08", "sets": [ { "exerciseId": %d, "reps": 6, "weightKg": 5 } ] }
				""".formatted(pullUps));
		// Un autre utilisateur fait des dips : ils ne doivent pas apparaître dans mes records
		String otherToken = registerNewUser();
		createWorkout(otherToken, """
				{ "date": "2026-11-10", "sets": [ { "exerciseId": %d, "reps": 20 } ] }
				""".formatted(exerciseId("Dips")));

		mockMvc.perform(get("/api/stats/records").header(AUTHORIZATION, bearer(token)))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", hasSize(2)))
				.andExpect(jsonPath("$[0].exercise.name").value("Tractions"))
				.andExpect(jsonPath("$[0].bestSet.reps").value(6))
				.andExpect(jsonPath("$[0].bestSet.weightKg").value(5))
				.andExpect(jsonPath("$[0].bestSet.date").value("2026-11-08"))
				.andExpect(jsonPath("$[1].exercise.name").value("Gainage"))
				.andExpect(jsonPath("$[1].bestSet.durationSeconds").value(90));
	}

	@Test
	void progressOnAnUnknownExerciseIsNotFound() throws Exception {
		mockMvc.perform(get("/api/stats/exercises/999999").header(AUTHORIZATION, bearer(token)))
				.andExpect(status().isNotFound());
	}
}
