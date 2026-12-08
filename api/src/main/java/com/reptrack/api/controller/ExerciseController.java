package com.reptrack.api.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.reptrack.api.dto.ExerciseResponse;
import com.reptrack.api.service.ExerciseService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

/**
 * Catalogue d'exercices (réservé aux utilisateurs connectés).
 */
@RestController
@RequestMapping("/api/exercises")
@Tag(name = "Exercices")
public class ExerciseController {

	private final ExerciseService exerciseService;

	public ExerciseController(ExerciseService exerciseService) {
		this.exerciseService = exerciseService;
	}

	/** GET /api/exercises : tous les exercices, triés par nom. */
	@GetMapping
	@Operation(summary = "Catalogue d'exercices", description = "Type REPS : mesuré en répétitions. Type DURATION : mesuré en secondes.")
	public List<ExerciseResponse> getExercises() {
		return exerciseService.getExercises();
	}
}
