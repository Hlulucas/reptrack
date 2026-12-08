import { useRouter } from 'expo-router';

import { createWorkout } from '@/api/endpoints';
import type { WorkoutInput } from '@/api/types';
import { WorkoutForm } from '@/components/workout/WorkoutForm';

/** Création d'une séance (route /workouts/new). */
export default function NewWorkoutScreen() {
  const router = useRouter();

  async function handleSubmit(input: WorkoutInput) {
    const workout = await createWorkout(input);
    // replace et non push : le bouton retour du détail ramène à la liste, pas au formulaire.
    router.replace(`/workouts/${workout.id}`);
  }

  return <WorkoutForm submitLabel="Enregistrer la séance" onSubmit={handleSubmit} />;
}
