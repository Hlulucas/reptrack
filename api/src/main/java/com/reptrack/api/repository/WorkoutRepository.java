package com.reptrack.api.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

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
}
