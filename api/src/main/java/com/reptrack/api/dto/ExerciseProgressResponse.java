package com.reptrack.api.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * Progression de l'utilisateur sur un exercice (GET /api/stats/exercises/{id}).
 *
 * @param exercise     l'exercice
 * @param sessionCount nombre de séances où l'exercice a été pratiqué
 * @param bestSet      meilleure série de tous les temps, null si l'exercice n'a jamais été pratiqué
 * @param sessions     une ligne par séance, dans l'ordre chronologique
 */
public record ExerciseProgressResponse(
		ExerciseResponse exercise,
		int sessionCount,
		BestSet bestSet,
		List<Session> sessions) {

	/** La meilleure série et la date à laquelle elle a été réalisée. */
	public record BestSet(LocalDate date, Integer reps, BigDecimal weightKg, Integer durationSeconds) {
	}

	/**
	 * Ce qui a été fait sur l'exercice pendant une séance.
	 *
	 * @param volume      total des répétitions (exercice REPS) ou des secondes (exercice DURATION)
	 * @param maxWeightKg lest le plus lourd de la séance, null si tout était au poids du corps
	 */
	public record Session(Long workoutId, LocalDate date, int setCount, int volume, BigDecimal maxWeightKg) {
	}
}
