import { useRouter } from 'expo-router';
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';

import { getExercises, getWorkouts } from '@/api/endpoints';
import type { Exercise, WorkoutSummary } from '@/api/types';
import { ErrorMessage } from '@/components/ErrorMessage';
import { LoadingView } from '@/components/LoadingView';
import { useApiData } from '@/hooks/useApiData';
import { colors, spacing } from '@/theme';
import { plural } from '@/utils/format';

/** Choix de l'exercice dont on veut voir la progression (route /progress). */
export default function ProgressScreen() {
  const router = useRouter();
  const exercises = useApiData(getExercises);
  const workouts = useApiData(getWorkouts);

  const error = exercises.error ?? workouts.error;
  if (exercises.data === null || workouts.data === null) {
    return error ? (
      <View style={styles.padded}>
        <ErrorMessage
          message={error}
          onRetry={() => {
            exercises.reload();
            workouts.reload();
          }}
        />
      </View>
    ) : (
      <LoadingView />
    );
  }

  const sections = buildSections(exercises.data, workouts.data);

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => String(item.exercise.id)}
      contentContainerStyle={styles.list}
      renderSectionHeader={({ section }) => <Text style={styles.sectionTitle}>{section.title}</Text>}
      renderItem={({ item }) => (
        <Pressable
          onPress={() => router.push(`/progress/${item.exercise.id}`)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}
        >
          <Text style={styles.itemName}>{item.exercise.name}</Text>
          <Text style={styles.itemDetail}>
            {item.sessionCount > 0 ? plural(item.sessionCount, 'séance') : item.exercise.muscleGroup}
          </Text>
        </Pressable>
      )}
    />
  );
}

type ExerciseItem = {
  exercise: Exercise;
  /** Nombre de mes séances qui contiennent cet exercice. */
  sessionCount: number;
};

/**
 * Deux groupes : les exercices déjà pratiqués (les plus fréquents d'abord), puis tous les autres.
 * Le nombre de séances est compté à partir de la liste des séances, qui donne le nom des exercices.
 */
function buildSections(exercises: Exercise[], workouts: WorkoutSummary[]) {
  const counts = new Map<string, number>();
  for (const workout of workouts) {
    for (const name of workout.exerciseNames) {
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  }

  const items: ExerciseItem[] = exercises.map((exercise) => ({
    exercise,
    sessionCount: counts.get(exercise.name) ?? 0,
  }));
  const practiced = items
    .filter((item) => item.sessionCount > 0)
    .sort((a, b) => b.sessionCount - a.sessionCount);
  const others = items.filter((item) => item.sessionCount === 0);

  const sections = [];
  if (practiced.length > 0) {
    sections.push({ title: 'Mes exercices', data: practiced });
  }
  sections.push({ title: practiced.length > 0 ? 'Autres exercices' : 'Tous les exercices', data: others });
  return sections;
}

const styles = StyleSheet.create({
  padded: {
    padding: spacing.md,
  },
  list: {
    padding: spacing.md,
  },
  sectionTitle: {
    marginTop: spacing.md,
    marginBottom: spacing.xs,
    fontSize: 13,
    fontWeight: '700',
    color: colors.muted,
    textTransform: 'uppercase',
    backgroundColor: colors.background,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.card,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemPressed: {
    backgroundColor: colors.primaryLight,
  },
  itemName: {
    fontSize: 16,
    color: colors.text,
  },
  itemDetail: {
    fontSize: 13,
    color: colors.muted,
  },
});
