package com.reptrack.api.dto;

import java.time.LocalDate;

/**
 * Résumé de l'activité de l'utilisateur (GET /api/stats/summary).
 *
 * @param totalWorkouts    nombre total de séances
 * @param workoutsThisWeek séances de la semaine en cours (du lundi au dimanche)
 * @param totalSets        nombre total de séries
 * @param lastWorkoutDate  date de la dernière séance, null s'il n'y en a aucune
 */
public record SummaryResponse(long totalWorkouts, long workoutsThisWeek, long totalSets, LocalDate lastWorkoutDate) {
}
