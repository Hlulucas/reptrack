package com.reptrack.api.dto;

import java.time.LocalDate;
import java.util.List;

import com.reptrack.api.entity.Workout;

/**
 * Le détail d'une séance, avec toutes ses séries dans l'ordre.
 */
public record WorkoutResponse(Long id, LocalDate date, String notes, List<SetResponse> sets) {

	public static WorkoutResponse from(Workout workout) {
		List<SetResponse> sets = workout.getSets().stream()
				.map(SetResponse::from)
				.toList();
		return new WorkoutResponse(workout.getId(), workout.getDate(), workout.getNotes(), sets);
	}
}
