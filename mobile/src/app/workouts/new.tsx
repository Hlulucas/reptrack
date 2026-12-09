import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';

import { createWorkout, getWorkout } from '@/api/endpoints';
import type { WorkoutInput } from '@/api/types';
import { ErrorMessage } from '@/components/ErrorMessage';
import { LoadingView } from '@/components/LoadingView';
import { WorkoutForm } from '@/components/workout/WorkoutForm';
import { useApiData } from '@/hooks/useApiData';
import { spacing } from '@/theme';

/**
 * Création d'une séance (route /workouts/new).
 * Avec /workouts/new?from=12 (bouton « Refaire cette séance »), le formulaire reprend les séries de la séance 12.
 */
export default function NewWorkoutScreen() {
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();

  async function handleSubmit(input: WorkoutInput) {
    const workout = await createWorkout(input);
    // replace et non push : le bouton retour du détail ne ramène pas au formulaire.
    router.replace(`/workouts/${workout.id}`);
  }

  if (from) {
    return <RepeatWorkoutForm workoutId={Number(from)} onSubmit={handleSubmit} />;
  }
  return <WorkoutForm submitLabel="Enregistrer la séance" showRestTimer onSubmit={handleSubmit} />;
}

type RepeatWorkoutFormProps = {
  workoutId: number;
  onSubmit: (input: WorkoutInput) => Promise<void>;
};

/**
 * Charge l'ancienne séance, puis affiche le formulaire pré-rempli avec ses séries.
 * C'est un composant à part car un hook (useApiData) ne peut pas être appelé sous condition :
 * il n'est utilisé que quand il y a une séance à refaire.
 */
function RepeatWorkoutForm({ workoutId, onSubmit }: RepeatWorkoutFormProps) {
  const loadWorkout = useCallback(() => getWorkout(workoutId), [workoutId]);
  const { data: workout, error, reload } = useApiData(loadWorkout);

  if (workout === null) {
    return error ? (
      <View style={styles.padded}>
        <ErrorMessage message={error} onRetry={reload} />
      </View>
    ) : (
      <LoadingView />
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Refaire une séance' }} />
      <WorkoutForm template={workout} submitLabel="Enregistrer la séance" showRestTimer onSubmit={onSubmit} />
    </>
  );
}

const styles = StyleSheet.create({
  padded: {
    padding: spacing.md,
  },
});
