package com.reptrack.api.entity;

import java.math.BigDecimal;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * Une série dans une séance (table "workout_sets") :
 * un exercice, et un nombre de répétitions ou une durée, avec éventuellement un lest.
 */
@Entity
@Table(name = "workout_sets")
public class WorkoutSet {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "workout_id")
	private Workout workout;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "exercise_id")
	private Exercise exercise;

	/** Ordre de la série dans la séance (1, 2, 3...). */
	private int position;

	/** Nombre de répétitions, pour un exercice de type REPS. */
	private Integer reps;

	/** Lest ou charge en kg ; null = poids du corps. BigDecimal évite les erreurs d'arrondi des double. */
	private BigDecimal weightKg;

	/** Durée en secondes, pour un exercice de type DURATION. */
	private Integer durationSeconds;

	protected WorkoutSet() {
	}

	public WorkoutSet(Exercise exercise, int position, Integer reps, BigDecimal weightKg, Integer durationSeconds) {
		this.exercise = exercise;
		this.position = position;
		this.reps = reps;
		this.weightKg = weightKg;
		this.durationSeconds = durationSeconds;
	}

	/** Rattache la série à sa séance (appelé par Workout.replaceSets). */
	void attachTo(Workout workout) {
		this.workout = workout;
	}

	public Long getId() {
		return id;
	}

	public Workout getWorkout() {
		return workout;
	}

	public Exercise getExercise() {
		return exercise;
	}

	public int getPosition() {
		return position;
	}

	public Integer getReps() {
		return reps;
	}

	public BigDecimal getWeightKg() {
		return weightKg;
	}

	public Integer getDurationSeconds() {
		return durationSeconds;
	}
}
