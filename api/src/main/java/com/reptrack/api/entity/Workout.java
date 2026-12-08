package com.reptrack.api.entity;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

/**
 * Une séance d'entraînement (table "workouts"), qui appartient à un utilisateur
 * et contient une liste ordonnée de séries.
 */
@Entity
@Table(name = "workouts")
public class Workout {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	/** Plusieurs séances pour un utilisateur. LAZY : l'utilisateur n'est chargé que si on y accède. */
	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id")
	private User user;

	@Column(name = "workout_date")
	private LocalDate date;

	private String notes;

	private Instant createdAt;

	/**
	 * Les séries de la séance.
	 * cascade = ALL : enregistrer ou supprimer la séance fait de même pour ses séries.
	 * orphanRemoval = true : une série retirée de la liste est supprimée de la base.
	 */
	@OneToMany(mappedBy = "workout", cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("position")
	private List<WorkoutSet> sets = new ArrayList<>();

	protected Workout() {
	}

	public Workout(User user, LocalDate date, String notes) {
		this.user = user;
		this.date = date;
		this.notes = notes;
		this.createdAt = Instant.now();
	}

	/** Modifie la date et les notes. */
	public void update(LocalDate date, String notes) {
		this.date = date;
		this.notes = notes;
	}

	/** Remplace toutes les séries par une nouvelle liste. */
	public void replaceSets(List<WorkoutSet> newSets) {
		sets.clear();
		for (WorkoutSet set : newSets) {
			set.attachTo(this);
			sets.add(set);
		}
	}

	public Long getId() {
		return id;
	}

	public User getUser() {
		return user;
	}

	public LocalDate getDate() {
		return date;
	}

	public String getNotes() {
		return notes;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}

	public List<WorkoutSet> getSets() {
		return sets;
	}
}
