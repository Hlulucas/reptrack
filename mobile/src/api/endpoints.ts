import { api } from './client';
import type {
  AuthResponse,
  Exercise,
  ExerciseProgress,
  LoginInput,
  PersonalRecord,
  RegisterInput,
  Summary,
  User,
  Workout,
  WorkoutInput,
  WorkoutSummary,
} from './types';

// Une fonction par route de l'API : les écrans n'écrivent jamais d'URL eux-mêmes.

// --- Authentification (routes publiques) ---
export const login = (input: LoginInput) => api.post<AuthResponse>('/api/auth/login', input);
export const register = (input: RegisterInput) => api.post<AuthResponse>('/api/auth/register', input);

// --- Utilisateur connecté ---
export const getMe = () => api.get<User>('/api/me');

// --- Catalogue d'exercices ---
export const getExercises = () => api.get<Exercise[]>('/api/exercises');

// --- Séances ---
export const getWorkouts = () => api.get<WorkoutSummary[]>('/api/workouts');
export const getWorkout = (id: number) => api.get<Workout>(`/api/workouts/${id}`);
export const createWorkout = (input: WorkoutInput) => api.post<Workout>('/api/workouts', input);
export const updateWorkout = (id: number, input: WorkoutInput) => api.put<Workout>(`/api/workouts/${id}`, input);
export const deleteWorkout = (id: number) => api.delete<void>(`/api/workouts/${id}`);

// --- Statistiques ---
export const getSummary = () => api.get<Summary>('/api/stats/summary');
export const getExerciseProgress = (exerciseId: number) =>
  api.get<ExerciseProgress>(`/api/stats/exercises/${exerciseId}`);
export const getPersonalRecords = () => api.get<PersonalRecord[]>('/api/stats/records');
