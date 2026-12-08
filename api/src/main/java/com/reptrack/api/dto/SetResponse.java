package com.reptrack.api.dto;

import java.math.BigDecimal;

import com.reptrack.api.entity.ExerciseType;
import com.reptrack.api.entity.WorkoutSet;

/**
 * Une série telle que renvoyée par l'API, avec le nom de l'exercice pour l'affichage.
 */
public record SetResponse(
		Long id,
		Long exerciseId,
		String exerciseName,
		ExerciseType exerciseType,
		Integer reps,
		BigDecimal weightKg,
		Integer durationSeconds) {

	public static SetResponse from(WorkoutSet set) {
		return new SetResponse(
				set.getId(),
				set.getExercise().getId(),
				set.getExercise().getName(),
				set.getExercise().getType(),
				set.getReps(),
				set.getWeightKg(),
				set.getDurationSeconds());
	}
}
