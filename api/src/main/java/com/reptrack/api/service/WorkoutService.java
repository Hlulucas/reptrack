package com.reptrack.api.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.reptrack.api.dto.SetRequest;
import com.reptrack.api.dto.WorkoutRequest;
import com.reptrack.api.dto.WorkoutResponse;
import com.reptrack.api.dto.WorkoutSummaryResponse;
import com.reptrack.api.entity.Exercise;
import com.reptrack.api.entity.ExerciseType;
import com.reptrack.api.entity.User;
import com.reptrack.api.entity.Workout;
import com.reptrack.api.entity.WorkoutSet;
import com.reptrack.api.exception.BadRequestException;
import com.reptrack.api.exception.NotFoundException;
import com.reptrack.api.repository.ExerciseRepository;
import com.reptrack.api.repository.UserRepository;
import com.reptrack.api.repository.WorkoutRepository;

/**
 * Création, lecture, modification et suppression des séances de l'utilisateur connecté.
 * Chaque méthode reçoit l'id de l'utilisateur (lu dans son jeton) et ne travaille que sur ses séances.
 */
@Service
public class WorkoutService {

	private final WorkoutRepository workoutRepository;
	private final ExerciseRepository exerciseRepository;
	private final UserRepository userRepository;

	public WorkoutService(WorkoutRepository workoutRepository, ExerciseRepository exerciseRepository,
			UserRepository userRepository) {
		this.workoutRepository = workoutRepository;
		this.exerciseRepository = exerciseRepository;
		this.userRepository = userRepository;
	}

	@Transactional(readOnly = true)
	public List<WorkoutSummaryResponse> getWorkouts(Long userId) {
		return workoutRepository.findByUserIdOrderByDateDescIdDesc(userId).stream()
				.map(WorkoutSummaryResponse::from)
				.toList();
	}

	@Transactional(readOnly = true)
	public WorkoutResponse getWorkout(Long userId, Long workoutId) {
		return WorkoutResponse.from(findOwnedWorkout(userId, workoutId));
	}

	@Transactional
	public WorkoutResponse createWorkout(Long userId, WorkoutRequest request) {
		// getReferenceById ne fait pas de requête : on a seulement besoin de l'id pour la clé étrangère.
		User user = userRepository.getReferenceById(userId);
		Workout workout = new Workout(user, request.date(), request.notes());
		workout.replaceSets(buildSets(request.sets()));
		return WorkoutResponse.from(workoutRepository.save(workout));
	}

	@Transactional
	public WorkoutResponse updateWorkout(Long userId, Long workoutId, WorkoutRequest request) {
		Workout workout = findOwnedWorkout(userId, workoutId);
		workout.update(request.date(), request.notes());
		workout.replaceSets(buildSets(request.sets()));
		// Pas besoin d'appeler save : l'entité est suivie par JPA, ses changements seront écrits en fin
		// de transaction. On force juste l'écriture maintenant pour connaître les id des nouvelles séries.
		workoutRepository.flush();
		return WorkoutResponse.from(workout);
	}

	@Transactional
	public void deleteWorkout(Long userId, Long workoutId) {
		workoutRepository.delete(findOwnedWorkout(userId, workoutId));
	}

	/**
	 * Cherche la séance parmi celles de l'utilisateur.
	 * Si elle appartient à quelqu'un d'autre, on répond "introuvable" (404) plutôt que "interdit" (403) :
	 * on ne confirme même pas qu'elle existe.
	 */
	private Workout findOwnedWorkout(Long userId, Long workoutId) {
		return workoutRepository.findByIdAndUserId(workoutId, userId)
				.orElseThrow(() -> new NotFoundException("Séance introuvable"));
	}

	/** Transforme les séries reçues en entités, en vérifiant qu'elles sont cohérentes avec leur exercice. */
	private List<WorkoutSet> buildSets(List<SetRequest> requests) {
		Map<Long, Exercise> exercisesById = loadExercises(requests);
		List<WorkoutSet> sets = new ArrayList<>();
		int position = 1;
		for (SetRequest request : requests) {
			Exercise exercise = exercisesById.get(request.exerciseId());
			if (exercise == null) {
				throw new BadRequestException("Exercice introuvable : " + request.exerciseId());
			}
			checkMeasure(position, exercise, request);
			sets.add(new WorkoutSet(exercise, position, request.reps(), request.weightKg(), request.durationSeconds()));
			position++;
		}
		return sets;
	}

	/** Charge en une seule requête tous les exercices cités dans les séries. */
	private Map<Long, Exercise> loadExercises(List<SetRequest> requests) {
		List<Long> ids = requests.stream().map(SetRequest::exerciseId).distinct().toList();
		return exerciseRepository.findAllById(ids).stream()
				.collect(Collectors.toMap(Exercise::getId, Function.identity()));
	}

	/** Un exercice en répétitions demande des répétitions, un exercice en durée demande une durée. */
	private void checkMeasure(int position, Exercise exercise, SetRequest request) {
		String prefix = "Série " + position + " (" + exercise.getName() + ") : ";
		if (exercise.getType() == ExerciseType.REPS) {
			if (request.reps() == null || request.durationSeconds() != null) {
				throw new BadRequestException(prefix + "indiquer un nombre de répétitions, sans durée");
			}
		} else {
			if (request.durationSeconds() == null || request.reps() != null) {
				throw new BadRequestException(prefix + "indiquer une durée en secondes, sans répétitions");
			}
		}
	}
}
