package com.reptrack.api.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.reptrack.api.entity.WorkoutSet;

/**
 * Lectures sur les séries, pour les statistiques.
 * (L'écriture des séries passe par leur séance, grâce à la cascade.)
 */
public interface WorkoutSetRepository extends JpaRepository<WorkoutSet, Long> {

	/** Nombre total de séries de l'utilisateur, toutes séances confondues. */
	@Query("select count(s) from WorkoutSet s where s.workout.user.id = :userId")
	long countByUserId(@Param("userId") Long userId);

	/**
	 * Toutes les séries d'un exercice pour un utilisateur, dans l'ordre chronologique.
	 * "join fetch" charge la séance de chaque série dans la même requête (pour connaître sa date).
	 */
	@Query("""
			select s from WorkoutSet s
			join fetch s.workout w
			where w.user.id = :userId and s.exercise.id = :exerciseId
			order by w.date, w.id, s.position
			""")
	List<WorkoutSet> findForProgress(@Param("userId") Long userId, @Param("exerciseId") Long exerciseId);

	/**
	 * Toutes les séries de l'utilisateur, dans l'ordre chronologique, pour calculer ses records.
	 * La séance et l'exercice de chaque série sont chargés dans la même requête.
	 */
	@Query("""
			select s from WorkoutSet s
			join fetch s.workout w
			join fetch s.exercise
			where w.user.id = :userId
			order by w.date, w.id, s.position
			""")
	List<WorkoutSet> findAllForRecords(@Param("userId") Long userId);
}
