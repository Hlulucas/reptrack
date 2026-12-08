import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';

import { getWorkout, updateWorkout } from '@/api/endpoints';
import type { WorkoutInput } from '@/api/types';
import { ErrorMessage } from '@/components/ErrorMessage';
import { LoadingView } from '@/components/LoadingView';
import { WorkoutForm } from '@/components/workout/WorkoutForm';
import { useApiData } from '@/hooks/useApiData';
import { spacing } from '@/theme';

/** Modification d'une séance (route /workouts/12/edit). */
export default function EditWorkoutScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const workoutId = Number(id);

  const loadWorkout = useCallback(() => getWorkout(workoutId), [workoutId]);
  const { data: workout, error, reload } = useApiData(loadWorkout);

  async function handleSubmit(input: WorkoutInput) {
    await updateWorkout(workoutId, input);
    // Retour au détail, qui se recharge automatiquement (useFocusEffect).
    router.back();
  }

  if (workout === null) {
    return error ? (
      <View style={styles.padded}>
        <ErrorMessage message={error} onRetry={reload} />
      </View>
    ) : (
      <LoadingView />
    );
  }

  return <WorkoutForm initialWorkout={workout} submitLabel="Enregistrer les modifications" onSubmit={handleSubmit} />;
}

const styles = StyleSheet.create({
  padded: {
    padding: spacing.md,
  },
});
