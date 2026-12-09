package com.reptrack.api.dto;

import com.reptrack.api.entity.Exercise;
import com.reptrack.api.entity.ExerciseType;

/**
 * Un exercice du catalogue.
 *
 * @param category famille de mouvements : Poussée, Tirage, Jambes, Gainage ou Figures
 */
public record ExerciseResponse(Long id, String name, String category, ExerciseType type) {

	public static ExerciseResponse from(Exercise exercise) {
		return new ExerciseResponse(exercise.getId(), exercise.getName(), exercise.getCategory(), exercise.getType());
	}
}
