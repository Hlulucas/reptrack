import type { Exercise, ExerciseType, SetInput, WorkoutSet } from '@/api/types';

/**
 * Une série en cours de saisie dans le formulaire.
 * Les valeurs sont gardées en texte, exactement comme dans les champs : "10", "7,5" ou "".
 * Elles ne sont converties en nombres qu'à l'envoi, après validation.
 */
export type SetDraft = {
  /** Identifiant local, pour que React suive chaque ligne quand on en supprime une. */
  key: number;
  exerciseId: number;
  exerciseName: string;
  exerciseType: ExerciseType;
  reps: string;
  weightKg: string;
  durationSeconds: string;
};

let nextKey = 1;

/** Une nouvelle série vide pour l'exercice choisi. */
export function newDraft(exercise: Exercise): SetDraft {
  return {
    key: nextKey++,
    exerciseId: exercise.id,
    exerciseName: exercise.name,
    exerciseType: exercise.type,
    reps: '',
    weightKg: '',
    durationSeconds: '',
  };
}

/** Une copie d'une série (bouton « Refaire la dernière série »). */
export function copyDraft(draft: SetDraft): SetDraft {
  return { ...draft, key: nextKey++ };
}

/** Une série déjà enregistrée, transformée pour être modifiée dans le formulaire. */
export function draftFromSet(set: WorkoutSet): SetDraft {
  return {
    key: nextKey++,
    exerciseId: set.exerciseId,
    exerciseName: set.exerciseName,
    exerciseType: set.exerciseType,
    reps: set.reps === null ? '' : String(set.reps),
    weightKg: set.weightKg === null ? '' : String(set.weightKg).replace('.', ','),
    durationSeconds: set.durationSeconds === null ? '' : String(set.durationSeconds),
  };
}

// Un entier positif : uniquement des chiffres.
const INTEGER = /^\d+$/;
// Un lest : jusqu'à 3 chiffres, puis éventuellement une virgule (ou un point) et 1 ou 2 décimales.
const WEIGHT = /^\d{1,3}([.,]\d{1,2})?$/;

/**
 * Vérifie une série avant l'envoi. Renvoie le message d'erreur, ou null si tout va bien.
 * Mêmes règles que l'API (SetRequest.java et WorkoutService.java).
 */
export function validateDraft(draft: SetDraft): string | null {
  if (draft.exerciseType === 'DURATION') {
    const duration = draft.durationSeconds.trim();
    if (duration === '') {
      return 'Indique la durée en secondes';
    }
    if (!INTEGER.test(duration) || Number(duration) < 1 || Number(duration) > 36000) {
      return 'Durée : un nombre entier de secondes, entre 1 et 36000';
    }
    return null;
  }

  const reps = draft.reps.trim();
  if (reps === '') {
    return 'Indique le nombre de répétitions';
  }
  if (!INTEGER.test(reps) || Number(reps) < 1 || Number(reps) > 1000) {
    return 'Répétitions : un nombre entier entre 1 et 1000';
  }
  const weight = draft.weightKg.trim();
  if (weight !== '' && !WEIGHT.test(weight)) {
    return 'Lest : un nombre entre 0 et 999,99 kg';
  }
  return null;
}

/** Convertit une série validée en objet JSON pour l'API. */
export function draftToInput(draft: SetDraft): SetInput {
  if (draft.exerciseType === 'DURATION') {
    return {
      exerciseId: draft.exerciseId,
      reps: null,
      weightKg: null,
      durationSeconds: Number(draft.durationSeconds.trim()),
    };
  }
  const weight = draft.weightKg.trim();
  return {
    exerciseId: draft.exerciseId,
    reps: Number(draft.reps.trim()),
    // "7,5" → 7.5 ; un champ vide veut dire "au poids du corps"
    weightKg: weight === '' ? null : Number(weight.replace(',', '.')),
    durationSeconds: null,
  };
}
