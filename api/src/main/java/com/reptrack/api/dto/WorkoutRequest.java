package com.reptrack.api.dto;

import java.time.LocalDate;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Corps des requêtes POST /api/workouts (création) et PUT /api/workouts/{id} (modification).
 * En modification, la liste des séries remplace entièrement l'ancienne.
 */
public record WorkoutRequest(

		@NotNull(message = "La date est obligatoire")
		LocalDate date,

		@Size(max = 1000, message = "Les notes ne doivent pas dépasser 1000 caractères")
		String notes,

		// @Valid : valide aussi chaque série de la liste
		@NotEmpty(message = "Une séance doit contenir au moins une série")
		@Size(max = 100, message = "Une séance ne peut pas contenir plus de 100 séries")
		List<@Valid SetRequest> sets) {

	/** Des notes vides ou faites d'espaces sont enregistrées comme absentes (null). */
	public WorkoutRequest {
		notes = (notes == null || notes.isBlank()) ? null : notes.trim();
	}
}
