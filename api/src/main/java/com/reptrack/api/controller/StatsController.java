package com.reptrack.api.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.reptrack.api.dto.ExerciseProgressResponse;
import com.reptrack.api.dto.SummaryResponse;
import com.reptrack.api.service.StatsService;

/**
 * Statistiques de l'utilisateur connecté.
 */
@RestController
@RequestMapping("/api/stats")
public class StatsController {

	private final StatsService statsService;

	public StatsController(StatsService statsService) {
		this.statsService = statsService;
	}

	/** GET /api/stats/summary : nombre de séances (total et semaine en cours), de séries, dernière séance. */
	@GetMapping("/summary")
	public SummaryResponse getSummary(@AuthenticationPrincipal Jwt jwt) {
		return statsService.getSummary(Long.valueOf(jwt.getSubject()));
	}

	/** GET /api/stats/exercises/{id} : meilleure série et volume par séance pour un exercice. */
	@GetMapping("/exercises/{id}")
	public ExerciseProgressResponse getExerciseProgress(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
		return statsService.getExerciseProgress(Long.valueOf(jwt.getSubject()), id);
	}
}
