package com.reptrack.api.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.reptrack.api.entity.Exercise;

/**
 * Accès au catalogue d'exercices (table "exercises").
 */
public interface ExerciseRepository extends JpaRepository<Exercise, Long> {

	/** select * from exercises order by name */
	List<Exercise> findAllByOrderByNameAsc();
}
