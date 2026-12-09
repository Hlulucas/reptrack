package com.reptrack.api.repository;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;

import com.reptrack.api.entity.Exercise;
import com.reptrack.api.entity.ExerciseType;
import com.reptrack.api.entity.User;
import com.reptrack.api.entity.Workout;
import com.reptrack.api.entity.WorkoutSet;

/**
 * Teste la couche d'accès aux données seule (@DataJpaTest : pas de web, pas de sécurité).
 * Chaque test tourne dans une transaction annulée à la fin : la base reste propre.
 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE) // garder notre H2 en mode PostgreSQL
@ActiveProfiles("test")
class RepositoryTest {

	@Autowired
	private ExerciseRepository exerciseRepository;

	@Autowired
	private UserRepository userRepository;

	@Autowired
	private WorkoutRepository workoutRepository;

	@Autowired
	private TestEntityManager entityManager;

	@Test
	void catalogIsLoadedByFlyway() {
		List<Exercise> exercises = exerciseRepository.findAllByOrderByNameAsc();

		// V2 crée 27 exercices ; V3 en retire 6 (musculation) et en ajoute 17 (callisthénie)
		assertThat(exercises).hasSize(38);
		assertThat(exercises).extracting(Exercise::getName)
				.contains("Pompes", "Tractions", "Gainage", "Front lever")
				.doesNotContain("Développé couché", "Squat barre");
		assertThat(exercises).extracting(Exercise::getCategory)
				.containsOnly("Poussée", "Tirage", "Jambes", "Gainage", "Figures");
		Exercise plank = exercises.stream().filter(e -> e.getName().equals("Gainage")).findFirst().orElseThrow();
		assertThat(plank.getType()).isEqualTo(ExerciseType.DURATION);
	}

	@Test
	void findsUserByEmail() {
		userRepository.save(new User("alice@example.com", "hash", "Alice"));

		assertThat(userRepository.findByEmail("alice@example.com")).isPresent();
		assertThat(userRepository.existsByEmail("bob@example.com")).isFalse();
	}

	@Test
	void savesWorkoutWithItsSetsInOrder() {
		User user = userRepository.save(new User("carol@example.com", "hash", "Carol"));
		Exercise pullUps = exerciseRepository.findAllByOrderByNameAsc().stream()
				.filter(e -> e.getName().equals("Tractions")).findFirst().orElseThrow();

		Workout workout = new Workout(user, LocalDate.of(2026, 12, 1), "Séance dos");
		workout.replaceSets(List.of(
				new WorkoutSet(pullUps, 2, 6, new BigDecimal("10.00"), null),
				new WorkoutSet(pullUps, 1, 8, null, null)));
		Long id = workoutRepository.save(workout).getId();

		// On vide le cache de JPA pour relire vraiment depuis la base
		entityManager.flush();
		entityManager.clear();

		Workout reloaded = workoutRepository.findById(id).orElseThrow();
		assertThat(reloaded.getSets()).hasSize(2);
		assertThat(reloaded.getSets()).extracting(WorkoutSet::getPosition).containsExactly(1, 2);
		assertThat(reloaded.getSets().get(1).getWeightKg()).isEqualByComparingTo("10");
	}
}
