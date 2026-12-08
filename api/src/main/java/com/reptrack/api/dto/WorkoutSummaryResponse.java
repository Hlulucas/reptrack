package com.reptrack.api.dto;

import java.time.LocalDate;
import java.util.List;

import com.reptrack.api.entity.Exercise;
import com.reptrack.api.entity.Workout;
import com.reptrack.api.entity.WorkoutSet;

/**
 * Une séance dans la liste "mes séances" : un résumé, sans le détail des séries.
 *
 * @param exerciseNames les exercices de la séance, sans doublon, dans l'ordre
 */
public record WorkoutSummaryResponse(Long id, LocalDate date, String notes, int setCount, List<String> exerciseNames) {

	public static WorkoutSummaryResponse from(Workout workout) {
		List<String> exerciseNames = workout.getSets().stream()
				.map(WorkoutSet::getExercise)
				.map(Exercise::getName)
				.distinct()
				.toList();
		return new WorkoutSummaryResponse(
				workout.getId(), workout.getDate(), workout.getNotes(), workout.getSets().size(), exerciseNames);
	}
}
