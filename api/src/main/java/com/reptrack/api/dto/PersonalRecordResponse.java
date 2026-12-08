package com.reptrack.api.dto;

import com.reptrack.api.dto.ExerciseProgressResponse.BestSet;

/**
 * Record personnel sur un exercice (GET /api/stats/records).
 *
 * @param exercise l'exercice
 * @param bestSet  la meilleure série de tous les temps sur cet exercice, et sa date
 *                 (même règle que la progression : voir StatsService)
 */
public record PersonalRecordResponse(ExerciseResponse exercise, BestSet bestSet) {
}
