package com.reptrack.api.service;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.reptrack.api.dto.ExerciseProgressResponse;
import com.reptrack.api.dto.ExerciseProgressResponse.BestSet;
import com.reptrack.api.dto.ExerciseProgressResponse.Session;
import com.reptrack.api.dto.ExerciseResponse;
import com.reptrack.api.dto.PersonalRecordResponse;
import com.reptrack.api.dto.SummaryResponse;
import com.reptrack.api.entity.Exercise;
import com.reptrack.api.entity.ExerciseType;
import com.reptrack.api.entity.Workout;
import com.reptrack.api.entity.WorkoutSet;
import com.reptrack.api.exception.NotFoundException;
import com.reptrack.api.repository.ExerciseRepository;
import com.reptrack.api.repository.WorkoutRepository;
import com.reptrack.api.repository.WorkoutSetRepository;

/**
 * Statistiques de l'utilisateur connecté : résumé global, progression par exercice et records personnels.
 */
@Service
public class StatsService {

	private final WorkoutRepository workoutRepository;
	private final WorkoutSetRepository workoutSetRepository;
	private final ExerciseRepository exerciseRepository;

	public StatsService(WorkoutRepository workoutRepository, WorkoutSetRepository workoutSetRepository,
			ExerciseRepository exerciseRepository) {
		this.workoutRepository = workoutRepository;
		this.workoutSetRepository = workoutSetRepository;
		this.exerciseRepository = exerciseRepository;
	}

	@Transactional(readOnly = true)
	public SummaryResponse getSummary(Long userId) {
		LocalDate today = LocalDate.now();
		LocalDate monday = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
		LocalDate sunday = monday.plusDays(6);
		return new SummaryResponse(
				workoutRepository.countByUserId(userId),
				workoutRepository.countByUserIdAndDateBetween(userId, monday, sunday),
				workoutSetRepository.countByUserId(userId),
				workoutRepository.findLastWorkoutDate(userId));
	}

	@Transactional(readOnly = true)
	public ExerciseProgressResponse getExerciseProgress(Long userId, Long exerciseId) {
		Exercise exercise = exerciseRepository.findById(exerciseId)
				.orElseThrow(() -> new NotFoundException("Exercice introuvable"));
		List<WorkoutSet> sets = workoutSetRepository.findForProgress(userId, exerciseId);

		// Regroupe les séries par séance (clé : id de la séance).
		// LinkedHashMap garde l'ordre d'insertion, donc l'ordre chronologique de la requête.
		Map<Long, List<WorkoutSet>> setsByWorkoutId = new LinkedHashMap<>();
		for (WorkoutSet set : sets) {
			setsByWorkoutId.computeIfAbsent(set.getWorkout().getId(), id -> new ArrayList<>()).add(set);
		}

		List<Session> sessions = new ArrayList<>();
		for (List<WorkoutSet> workoutSets : setsByWorkoutId.values()) {
			sessions.add(toSession(workoutSets.get(0).getWorkout(), workoutSets, exercise.getType()));
		}

		return new ExerciseProgressResponse(
				ExerciseResponse.from(exercise),
				sessions.size(),
				findBestSet(sets, exercise.getType()),
				sessions);
	}

	/**
	 * Le record (meilleure série) de chaque exercice pratiqué, les plus récents d'abord.
	 * Toutes les séries sont lues en une seule requête, puis regroupées par exercice.
	 */
	@Transactional(readOnly = true)
	public List<PersonalRecordResponse> getPersonalRecords(Long userId) {
		Map<Long, List<WorkoutSet>> setsByExerciseId = new LinkedHashMap<>();
		for (WorkoutSet set : workoutSetRepository.findAllForRecords(userId)) {
			setsByExerciseId.computeIfAbsent(set.getExercise().getId(), id -> new ArrayList<>()).add(set);
		}

		List<PersonalRecordResponse> records = new ArrayList<>();
		for (List<WorkoutSet> sets : setsByExerciseId.values()) {
			Exercise exercise = sets.get(0).getExercise();
			records.add(new PersonalRecordResponse(ExerciseResponse.from(exercise), findBestSet(sets, exercise.getType())));
		}

		// Le record le plus récent en premier ; à date égale, par ordre alphabétique
		records.sort(Comparator.comparing((PersonalRecordResponse record) -> record.bestSet().date()).reversed()
				.thenComparing(record -> record.exercise().name()));
		return records;
	}

	/** Résume les séries d'une séance : nombre, volume et lest maximal. */
	private Session toSession(Workout workout, List<WorkoutSet> sets, ExerciseType type) {
		int volume = 0;
		BigDecimal maxWeight = null;
		for (WorkoutSet set : sets) {
			volume += (type == ExerciseType.REPS) ? set.getReps() : set.getDurationSeconds();
			if (set.getWeightKg() != null && (maxWeight == null || set.getWeightKg().compareTo(maxWeight) > 0)) {
				maxWeight = set.getWeightKg();
			}
		}
		return new Session(workout.getId(), workout.getDate(), sets.size(), volume, maxWeight);
	}

	/**
	 * La meilleure série :
	 * - exercice en durée : la plus longue ;
	 * - exercice en répétitions : la plus lourde, et à lest égal celle qui a le plus de répétitions
	 *   (le poids du corps compte comme 0 kg de lest).
	 * En cas d'égalité, on garde la plus ancienne : c'est la date où le record a été atteint.
	 */
	private BestSet findBestSet(List<WorkoutSet> sets, ExerciseType type) {
		WorkoutSet best = null;
		for (WorkoutSet set : sets) {
			if (best == null || isBetter(set, best, type)) {
				best = set;
			}
		}
		if (best == null) {
			return null;
		}
		return new BestSet(best.getWorkout().getDate(), best.getReps(), best.getWeightKg(), best.getDurationSeconds());
	}

	private boolean isBetter(WorkoutSet candidate, WorkoutSet best, ExerciseType type) {
		if (type == ExerciseType.DURATION) {
			return candidate.getDurationSeconds() > best.getDurationSeconds();
		}
		int byWeight = weightOf(candidate).compareTo(weightOf(best));
		if (byWeight != 0) {
			return byWeight > 0;
		}
		return candidate.getReps() > best.getReps();
	}

	private BigDecimal weightOf(WorkoutSet set) {
		return set.getWeightKg() == null ? BigDecimal.ZERO : set.getWeightKg();
	}
}
