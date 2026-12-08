package com.reptrack.api.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.reptrack.api.dto.ExerciseResponse;
import com.reptrack.api.repository.ExerciseRepository;

/**
 * Catalogue d'exercices.
 */
@Service
public class ExerciseService {

	private final ExerciseRepository exerciseRepository;

	public ExerciseService(ExerciseRepository exerciseRepository) {
		this.exerciseRepository = exerciseRepository;
	}

	@Transactional(readOnly = true)
	public List<ExerciseResponse> getExercises() {
		return exerciseRepository.findAllByOrderByNameAsc().stream()
				.map(ExerciseResponse::from)
				.toList();
	}
}
