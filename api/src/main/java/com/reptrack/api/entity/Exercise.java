package com.reptrack.api.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * Un exercice du catalogue (table "exercises"), commun à tous les utilisateurs.
 * Le catalogue est rempli par la migration Flyway V2.
 */
@Entity
@Table(name = "exercises")
public class Exercise {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String name;

	private String muscleGroup;

	/** Stocké en texte ("REPS" ou "DURATION") plutôt qu'en numéro, pour rester lisible en base. */
	@Enumerated(EnumType.STRING)
	private ExerciseType type;

	protected Exercise() {
	}

	public Exercise(String name, String muscleGroup, ExerciseType type) {
		this.name = name;
		this.muscleGroup = muscleGroup;
		this.type = type;
	}

	public Long getId() {
		return id;
	}

	public String getName() {
		return name;
	}

	public String getMuscleGroup() {
		return muscleGroup;
	}

	public ExerciseType getType() {
		return type;
	}
}
