import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { errorMessage } from '@/api/ApiError';
import { deleteWorkout, getWorkout } from '@/api/endpoints';
import type { WorkoutSet } from '@/api/types';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ErrorMessage } from '@/components/ErrorMessage';
import { HeaderButton } from '@/components/HeaderButton';
import { LoadingView } from '@/components/LoadingView';
import { useApiData } from '@/hooks/useApiData';
import { colors, spacing } from '@/theme';
import { confirmAction } from '@/utils/confirm';
import { capitalize, formatLongDate, formatSet, plural } from '@/utils/format';

/** Le détail d'une séance (route /workouts/12) : ses séries, regroupées par exercice. */
export default function WorkoutDetailScreen() {
  const router = useRouter();
  // [id] dans le nom du dossier : la valeur arrive en paramètre, toujours sous forme de texte.
  const { id } = useLocalSearchParams<{ id: string }>();
  const workoutId = Number(id);

  // useCallback : la fonction ne change que si l'id change (voir useApiData).
  const loadWorkout = useCallback(() => getWorkout(workoutId), [workoutId]);
  const { data: workout, error, reload } = useApiData(loadWorkout);

  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    const confirmed = await confirmAction(
      'Supprimer la séance ?',
      'La séance et toutes ses séries seront définitivement supprimées.',
      'Supprimer',
    );
    if (!confirmed) {
      return;
    }
    setIsDeleting(true);
    try {
      await deleteWorkout(workoutId);
      router.back();
    } catch (e) {
      setDeleteError(errorMessage(e));
      setIsDeleting(false);
    }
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

  const groups = groupByExercise(workout.sets);
  const exerciseCount = new Set(workout.sets.map((set) => set.exerciseId)).size;

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <HeaderButton title="Modifier" onPress={() => router.push(`/workouts/${workoutId}/edit`)} />
          ),
        }}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View>
          <Text style={styles.date}>{capitalize(formatLongDate(workout.date))}</Text>
          <Text style={styles.meta}>
            {plural(workout.sets.length, 'série')} · {plural(exerciseCount, 'exercice')}
          </Text>
        </View>

        {workout.notes ? (
          <Card>
            <Text style={styles.notes}>{workout.notes}</Text>
          </Card>
        ) : null}

        {groups.map((group, groupIndex) => (
          <Card key={groupIndex}>
            <Text style={styles.exercise}>{group.exerciseName}</Text>
            {group.sets.map((set, setIndex) => (
              <View key={set.id} style={styles.setRow}>
                <Text style={styles.setNumber}>Série {setIndex + 1}</Text>
                <Text style={styles.setValue}>{formatSet(set)}</Text>
              </View>
            ))}
          </Card>
        ))}

        {/* Reprend les séries de cette séance dans une nouvelle, datée d'aujourd'hui. */}
        <Button
          title="Refaire cette séance"
          icon="replay"
          onPress={() => router.push(`/workouts/new?from=${workoutId}`)}
        />

        {deleteError ? <ErrorMessage message={deleteError} /> : null}
        <Button title="Supprimer la séance" variant="danger" onPress={handleDelete} loading={isDeleting} />
      </ScrollView>
    </>
  );
}

type SetGroup = {
  exerciseName: string;
  sets: WorkoutSet[];
};

/**
 * Regroupe les séries consécutives du même exercice :
 * [Tractions, Tractions, Dips] → [Tractions (2 séries), Dips (1 série)].
 */
function groupByExercise(sets: WorkoutSet[]): SetGroup[] {
  const groups: SetGroup[] = [];
  let previousExerciseId: number | null = null;
  for (const set of sets) {
    if (set.exerciseId === previousExerciseId) {
      groups[groups.length - 1].sets.push(set);
    } else {
      groups.push({ exerciseName: set.exerciseName, sets: [set] });
    }
    previousExerciseId = set.exerciseId;
  }
  return groups;
}

const styles = StyleSheet.create({
  padded: {
    padding: spacing.md,
  },
  content: {
    padding: spacing.md,
    gap: spacing.md,
  },
  date: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
  },
  meta: {
    marginTop: spacing.xs,
    fontSize: 15,
    color: colors.muted,
  },
  notes: {
    fontSize: 15,
    color: colors.text,
    fontStyle: 'italic',
  },
  exercise: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  setRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  setNumber: {
    fontSize: 15,
    color: colors.muted,
  },
  setValue: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
});
