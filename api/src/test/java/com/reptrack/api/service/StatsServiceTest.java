package com.reptrack.api.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import com.reptrack.api.dto.ExerciseProgressResponse;
import com.reptrack.api.dto.ExerciseProgressResponse.Session;
import com.reptrack.api.dto.PersonalRecordResponse;
import com.reptrack.api.entity.Exercise;
import com.reptrack.api.entity.ExerciseType;
import com.reptrack.api.entity.User;
import com.reptrack.api.entity.Workout;
import com.reptrack.api.entity.WorkoutSet;
import com.reptrack.api.repository.ExerciseRepository;
import com.reptrack.api.repository.WorkoutRepository;
import com.reptrack.api.repository.WorkoutSetRepository;

/**
 * Test unitaire de StatsService : pas de Spring, pas de base de données.
 * Les repositories sont remplacés par des "mocks" Mockito, à qui on dicte les réponses.
 * On teste ainsi uniquement les calculs, très rapidement.
 */
@ExtendWith(MockitoExtension.class)
class StatsServiceTest {

	private static final long USER_ID = 1L;

	@Mock
	private WorkoutRepository workoutRepository;

	@Mock
	private WorkoutSetRepository workoutSetRepository;

	@Mock
	private ExerciseRepository exerciseRepository;

	@InjectMocks // crée un StatsService en lui passant les trois mocks
	private StatsService statsService;

	private final User user = new User("test@example.com", "hash", "Test");
	private long nextWorkoutId = 1;

	@Test
	void bestSetIsTheHeaviestThenTheOneWithMostReps() {
		Exercise pullUps = exercise(9L, "Tractions", ExerciseType.REPS);
		Workout first = workout("2026-11-01", repsSet(pullUps, 12, null), repsSet(pullUps, 6, "10"));
		Workout second = workout("2026-11-08", repsSet(pullUps, 8, "10"), repsSet(pullUps, 15, null));
		mockProgress(pullUps, first, second);

		ExerciseProgressResponse progress = statsService.getExerciseProgress(USER_ID, 9L);

		// 10 kg bat le poids du corps ; à 10 kg, 8 répétitions battent 6
		assertThat(progress.bestSet().reps()).isEqualTo(8);
		assertThat(progress.bestSet().weightKg()).isEqualByComparingTo("10");
		assertThat(progress.bestSet().date()).isEqualTo(LocalDate.parse("2026-11-08"));
		assertThat(progress.sessions()).extracting(Session::volume).containsExactly(18, 23);
		assertThat(progress.sessions()).extracting(Session::maxWeightKg)
				.usingComparatorForType(BigDecimal::compareTo, BigDecimal.class)
				.containsExactly(new BigDecimal("10"), new BigDecimal("10"));
	}

	@Test
	void onATieTheOldestSetIsKept() {
		Exercise pullUps = exercise(9L, "Tractions", ExerciseType.REPS);
		Workout first = workout("2026-11-01", repsSet(pullUps, 10, null));
		Workout second = workout("2026-11-08", repsSet(pullUps, 10, null));
		mockProgress(pullUps, first, second);

		ExerciseProgressResponse progress = statsService.getExerciseProgress(USER_ID, 9L);

		assertThat(progress.bestSet().date()).isEqualTo(LocalDate.parse("2026-11-01"));
	}

	@Test
	void durationExerciseUsesTheLongestSetAndSumsSeconds() {
		Exercise plank = exercise(22L, "Gainage", ExerciseType.DURATION);
		Workout first = workout("2026-11-01", durationSet(plank, 45), durationSet(plank, 30));
		Workout second = workout("2026-11-08", durationSet(plank, 60), durationSet(plank, 90));
		mockProgress(plank, first, second);

		ExerciseProgressResponse progress = statsService.getExerciseProgress(USER_ID, 22L);

		assertThat(progress.bestSet().durationSeconds()).isEqualTo(90);
		assertThat(progress.sessions()).extracting(Session::volume).containsExactly(75, 150);
		assertThat(progress.sessions()).extracting(Session::maxWeightKg).containsOnlyNulls();
	}

	@Test
	void noSetMeansNoBestSetAndNoSession() {
		Exercise dips = exercise(6L, "Dips", ExerciseType.REPS);
		mockProgress(dips);

		ExerciseProgressResponse progress = statsService.getExerciseProgress(USER_ID, 6L);

		assertThat(progress.bestSet()).isNull();
		assertThat(progress.sessionCount()).isZero();
		assertThat(progress.sessions()).isEmpty();
	}

	@Test
	void recordsKeepTheBestSetOfEachExerciseMostRecentFirst() {
		Exercise pullUps = exercise(9L, "Tractions", ExerciseType.REPS);
		Exercise plank = exercise(22L, "Gainage", ExerciseType.DURATION);
		Workout first = workout("2026-11-01", repsSet(pullUps, 10, null), durationSet(plank, 90));
		Workout second = workout("2026-11-08", repsSet(pullUps, 5, "7.5"), durationSet(plank, 60));
		List<WorkoutSet> sets = new ArrayList<>(first.getSets());
		sets.addAll(second.getSets());
		when(workoutSetRepository.findAllForRecords(USER_ID)).thenReturn(sets);

		List<PersonalRecordResponse> records = statsService.getPersonalRecords(USER_ID);

		// Tractions : 5 rép. à +7,5 kg (le 8 nov.) battent 10 rép. au poids du corps
		// Gainage : 90 s (le 1er nov.) battent 60 s. Le record le plus récent vient en premier.
		assertThat(records).extracting(record -> record.exercise().name()).containsExactly("Tractions", "Gainage");
		assertThat(records.get(0).bestSet().reps()).isEqualTo(5);
		assertThat(records.get(0).bestSet().date()).isEqualTo(LocalDate.parse("2026-11-08"));
		assertThat(records.get(1).bestSet().durationSeconds()).isEqualTo(90);
	}

	// ---------- Préparation des données ----------

	/** Les mocks renvoient cet exercice et les séries de ces séances. */
	private void mockProgress(Exercise exercise, Workout... workouts) {
		List<WorkoutSet> sets = new ArrayList<>();
		for (Workout workout : workouts) {
			sets.addAll(workout.getSets());
		}
		when(exerciseRepository.findById(exercise.getId())).thenReturn(Optional.of(exercise));
		when(workoutSetRepository.findForProgress(USER_ID, exercise.getId())).thenReturn(sets);
	}

	private Exercise exercise(long id, String name, ExerciseType type) {
		Exercise exercise = new Exercise(name, "Test", type);
		// L'id est normalement donné par la base : on le fixe à la main pour le test.
		ReflectionTestUtils.setField(exercise, "id", id);
		return exercise;
	}

	private Workout workout(String date, WorkoutSet... sets) {
		Workout workout = new Workout(user, LocalDate.parse(date), null);
		ReflectionTestUtils.setField(workout, "id", nextWorkoutId++);
		workout.replaceSets(List.of(sets));
		return workout;
	}

	private WorkoutSet repsSet(Exercise exercise, int reps, String weightKg) {
		return new WorkoutSet(exercise, 1, reps, weightKg == null ? null : new BigDecimal(weightKg), null);
	}

	private WorkoutSet durationSet(Exercise exercise, int seconds) {
		return new WorkoutSet(exercise, 1, null, null, seconds);
	}
}
