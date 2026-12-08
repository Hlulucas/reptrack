package com.reptrack.api.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.reptrack.api.dto.ExerciseResponse;
import com.reptrack.api.service.ExerciseService;

/**
 * Catalogue d'exercices (réservé aux utilisateurs connectés).
 */
@RestController
@RequestMapping("/api/exercises")
public class ExerciseController {

	private final ExerciseService exerciseService;

	public ExerciseController(ExerciseService exerciseService) {
		this.exerciseService = exerciseService;
	}

	/** GET /api/exercises : tous les exercices, triés par nom. */
	@GetMapping
	public List<ExerciseResponse> getExercises() {
		return exerciseService.getExercises();
	}
}
