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
 * Le catalogue est rempli par les migrations Flyway V2 et V3.
 */
@Entity
@Table(name = "exercises")
public class Exercise {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String name;

	/** Famille de mouvements : Poussée, Tirage, Jambes, Gainage ou Figures. */
	private String category;

	/** Stocké en texte ("REPS" ou "DURATION") plutôt qu'en numéro, pour rester lisible en base. */
	@Enumerated(EnumType.STRING)
	private ExerciseType type;

	protected Exercise() {
	}

	public Exercise(String name, String category, ExerciseType type) {
		this.name = name;
		this.category = category;
		this.type = type;
	}

	public Long getId() {
		return id;
	}

	public String getName() {
		return name;
	}

	public String getCategory() {
		return category;
	}

	public ExerciseType getType() {
		return type;
	}
}
