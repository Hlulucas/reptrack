package com.reptrack.api.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.reptrack.api.entity.Workout;

/**
 * Accès aux séances (table "workouts").
 * Les séries sont enregistrées avec leur séance grâce à la cascade : pas besoin de repository dédié.
 *
 * Toutes les recherches filtrent sur l'utilisateur : un utilisateur ne peut jamais
 * lire la séance d'un autre, même en devinant son id.
 */
public interface WorkoutRepository extends JpaRepository<Workout, Long> {

	/**
	 * Les séances d'un utilisateur, les plus récentes d'abord.
	 * @EntityGraph charge les séries et leurs exercices dans la même requête SQL (jointures),
	 * ce qui évite le problème N+1 (une requête de plus par séance).
	 */
	@EntityGraph(attributePaths = { "sets", "sets.exercise" })
	List<Workout> findByUserIdOrderByDateDescIdDesc(Long userId);

	/** Une séance, seulement si elle appartient à cet utilisateur. */
	@EntityGraph(attributePaths = { "sets", "sets.exercise" })
	Optional<Workout> findByIdAndUserId(Long id, Long userId);

	// --- Statistiques ---

	/** select count(*) from workouts where user_id = ? */
	long countByUserId(Long userId);

	/** select count(*) from workouts where user_id = ? and workout_date between ? and ? */
	long countByUserIdAndDateBetween(Long userId, LocalDate start, LocalDate end);

	/** Date de la dernière séance, ou null s'il n'y en a aucune. Requête écrite en JPQL (sur les entités). */
	@Query("select max(w.date) from Workout w where w.user.id = :userId")
	LocalDate findLastWorkoutDate(@Param("userId") Long userId);
}
