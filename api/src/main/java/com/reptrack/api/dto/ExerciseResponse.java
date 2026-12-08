package com.reptrack.api.dto;

import com.reptrack.api.entity.Exercise;
import com.reptrack.api.entity.ExerciseType;

/**
 * Un exercice du catalogue.
 */
public record ExerciseResponse(Long id, String name, String muscleGroup, ExerciseType type) {

	public static ExerciseResponse from(Exercise exercise) {
		return new ExerciseResponse(exercise.getId(), exercise.getName(), exercise.getMuscleGroup(), exercise.getType());
	}
}
