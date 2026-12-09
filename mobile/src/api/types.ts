// Types TypeScript qui décrivent le JSON échangé avec l'API.
// Ils correspondent aux DTO (records Java) du dossier api/src/main/java/com/reptrack/api/dto.
// Les dates voyagent sous forme de texte au format ISO "AAAA-MM-JJ".

// --- Authentification ---

export type User = {
  id: number;
  email: string;
  displayName: string;
};

export type AuthResponse = {
  token: string;
  user: User;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = {
  email: string;
  password: string;
  displayName: string;
};

// --- Exercices ---

/** REPS : on compte des répétitions (pompes). DURATION : on mesure une durée (gainage). */
export type ExerciseType = 'REPS' | 'DURATION';

export type Exercise = {
  id: number;
  name: string;
  /** Famille de mouvements : Poussée, Tirage, Jambes, Gainage ou Figures. */
  category: string;
  type: ExerciseType;
};

// --- Séances ---

export type WorkoutSet = {
  id: number;
  exerciseId: number;
  exerciseName: string;
  exerciseType: ExerciseType;
  reps: number | null;
  weightKg: number | null;
  durationSeconds: number | null;
};

/** Le détail d'une séance (GET /api/workouts/{id}). */
export type Workout = {
  id: number;
  date: string;
  notes: string | null;
  sets: WorkoutSet[];
};

/** Une séance dans la liste (GET /api/workouts) : un résumé sans les séries. */
export type WorkoutSummary = {
  id: number;
  date: string;
  notes: string | null;
  setCount: number;
  exerciseNames: string[];
};

/** Une série envoyée à l'API (création ou modification d'une séance). */
export type SetInput = {
  exerciseId: number;
  reps: number | null;
  weightKg: number | null;
  durationSeconds: number | null;
};

export type WorkoutInput = {
  date: string;
  notes: string | null;
  sets: SetInput[];
};

// --- Statistiques ---

export type Summary = {
  totalWorkouts: number;
  workoutsThisWeek: number;
  totalSets: number;
  lastWorkoutDate: string | null;
};

export type BestSet = {
  date: string;
  reps: number | null;
  weightKg: number | null;
  durationSeconds: number | null;
};

export type ProgressSession = {
  workoutId: number;
  date: string;
  setCount: number;
  /** Total des répétitions (exercice REPS) ou des secondes (exercice DURATION). */
  volume: number;
  maxWeightKg: number | null;
};

export type ExerciseProgress = {
  exercise: Exercise;
  sessionCount: number;
  bestSet: BestSet | null;
  sessions: ProgressSession[];
};

/** Le record (meilleure série) sur un exercice pratiqué (GET /api/stats/records). */
export type PersonalRecord = {
  exercise: Exercise;
  bestSet: BestSet;
};
