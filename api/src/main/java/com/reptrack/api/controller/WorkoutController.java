package com.reptrack.api.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.reptrack.api.dto.WorkoutRequest;
import com.reptrack.api.dto.WorkoutResponse;
import com.reptrack.api.dto.WorkoutSummaryResponse;
import com.reptrack.api.service.WorkoutService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

/**
 * Séances de l'utilisateur connecté.
 * L'id de l'utilisateur vient toujours du jeton, jamais de la requête : impossible de se faire passer pour un autre.
 */
@RestController
@RequestMapping("/api/workouts")
@Tag(name = "Séances", description = "Séances de l'utilisateur connecté (la séance d'un autre utilisateur renvoie 404)")
public class WorkoutController {

	private final WorkoutService workoutService;

	public WorkoutController(WorkoutService workoutService) {
		this.workoutService = workoutService;
	}

	/** GET /api/workouts : mes séances, les plus récentes d'abord. */
	@GetMapping
	@Operation(summary = "Mes séances", description = "Les plus récentes d'abord, avec le nombre de séries et les exercices.")
	public List<WorkoutSummaryResponse> getWorkouts(@AuthenticationPrincipal Jwt jwt) {
		return workoutService.getWorkouts(userId(jwt));
	}

	/** GET /api/workouts/{id} : le détail d'une de mes séances. */
	@GetMapping("/{id}")
	@Operation(summary = "Détail d'une séance")
	public WorkoutResponse getWorkout(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
		return workoutService.getWorkout(userId(jwt), id);
	}

	/** POST /api/workouts : crée une séance. Réponse 201 avec l'adresse de la nouvelle séance (en-tête Location). */
	@PostMapping
	@Operation(summary = "Créer une séance",
			description = "Chaque série indique exerciseId, et reps (exercice REPS) ou durationSeconds (exercice DURATION). weightKg est facultatif.")
	public ResponseEntity<WorkoutResponse> createWorkout(@AuthenticationPrincipal Jwt jwt,
			@Valid @RequestBody WorkoutRequest request) {
		WorkoutResponse created = workoutService.createWorkout(userId(jwt), request);
		return ResponseEntity.created(URI.create("/api/workouts/" + created.id())).body(created);
	}

	/** PUT /api/workouts/{id} : remplace la date, les notes et toutes les séries. */
	@PutMapping("/{id}")
	@Operation(summary = "Modifier une séance", description = "Remplace la date, les notes et toutes les séries.")
	public WorkoutResponse updateWorkout(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id,
			@Valid @RequestBody WorkoutRequest request) {
		return workoutService.updateWorkout(userId(jwt), id, request);
	}

	/** DELETE /api/workouts/{id} : supprime la séance et ses séries. Réponse 204, sans contenu. */
	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@Operation(summary = "Supprimer une séance")
	public void deleteWorkout(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
		workoutService.deleteWorkout(userId(jwt), id);
	}

	/** Le "subject" du jeton contient l'id de l'utilisateur. */
	private Long userId(Jwt jwt) {
		return Long.valueOf(jwt.getSubject());
	}
}
