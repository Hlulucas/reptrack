package com.reptrack.api.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.reptrack.api.entity.Workout;

/**
 * Accès aux séances (table "workouts").
 * Les séries sont enregistrées avec leur séance grâce à la cascade : pas besoin de repository dédié.
 */
public interface WorkoutRepository extends JpaRepository<Workout, Long> {
}
