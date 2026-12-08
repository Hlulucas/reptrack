package com.reptrack.api.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

/**
 * Une série envoyée par le client.
 * Selon le type de l'exercice, "reps" ou "durationSeconds" est obligatoire :
 * cette règle dépend de la base, elle est donc vérifiée dans WorkoutService.
 */
public record SetRequest(

		@NotNull(message = "L'exercice est obligatoire")
		Long exerciseId,

		@Positive(message = "Le nombre de répétitions doit être positif")
		@Max(value = 1000, message = "Le nombre de répétitions ne doit pas dépasser 1000")
		Integer reps,

		@PositiveOrZero(message = "Le lest ne peut pas être négatif")
		@Digits(integer = 3, fraction = 2, message = "Le lest doit être inférieur à 1000 kg, avec 2 décimales au plus")
		BigDecimal weightKg,

		@Positive(message = "La durée doit être positive")
		@Max(value = 36000, message = "La durée ne doit pas dépasser 10 heures")
		Integer durationSeconds) {
}
