package com.reptrack.api.controller;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.reptrack.api.dto.ExerciseProgressResponse;
import com.reptrack.api.dto.PersonalRecordResponse;
import com.reptrack.api.dto.SummaryResponse;
import com.reptrack.api.service.StatsService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

/**
 * Statistiques de l'utilisateur connecté.
 */
@RestController
@RequestMapping("/api/stats")
@Tag(name = "Statistiques")
public class StatsController {

	private final StatsService statsService;

	public StatsController(StatsService statsService) {
		this.statsService = statsService;
	}

	/** GET /api/stats/summary : nombre de séances (total et semaine en cours), de séries, dernière séance. */
	@GetMapping("/summary")
	@Operation(summary = "Résumé", description = "Séances au total et cette semaine (lundi à dimanche), séries, dernière séance.")
	public SummaryResponse getSummary(@AuthenticationPrincipal Jwt jwt) {
		return statsService.getSummary(Long.valueOf(jwt.getSubject()));
	}

	/** GET /api/stats/exercises/{id} : meilleure série et volume par séance pour un exercice. */
	@GetMapping("/exercises/{id}")
	@Operation(summary = "Progression sur un exercice",
			description = "Meilleure série, et pour chaque séance : nombre de séries, volume (répétitions ou secondes), lest maximal.")
	public ExerciseProgressResponse getExerciseProgress(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
		return statsService.getExerciseProgress(Long.valueOf(jwt.getSubject()), id);
	}

	/** GET /api/stats/records : la meilleure série de chaque exercice pratiqué. */
	@GetMapping("/records")
	@Operation(summary = "Records personnels",
			description = "Meilleure série de chaque exercice pratiqué, les records les plus récents d'abord.")
	public List<PersonalRecordResponse> getPersonalRecords(@AuthenticationPrincipal Jwt jwt) {
		return statsService.getPersonalRecords(Long.valueOf(jwt.getSubject()));
	}
}
