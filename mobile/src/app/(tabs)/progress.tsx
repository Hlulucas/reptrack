import { useRouter } from 'expo-router';
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';

import { getExercises, getPersonalRecords, getWorkouts } from '@/api/endpoints';
import type { Exercise, PersonalRecord, WorkoutSummary } from '@/api/types';
import { ErrorMessage } from '@/components/ErrorMessage';
import { Icon } from '@/components/Icon';
import { LoadingView } from '@/components/LoadingView';
import { useApiData } from '@/hooks/useApiData';
import { cardRadius, colors, spacing } from '@/theme';
import { formatSet, plural } from '@/utils/format';

/** L'onglet Progression (route /progress) : choix d'un exercice, avec mon record sur ceux déjà pratiqués. */
export default function ProgressScreen() {
  const router = useRouter();
  const exercises = useApiData(getExercises);
  const workouts = useApiData(getWorkouts);
  const records = useApiData(getPersonalRecords);

  const error = exercises.error ?? workouts.error ?? records.error;
  if (exercises.data === null || workouts.data === null || records.data === null) {
    return error ? (
      <View style={styles.padded}>
        <ErrorMessage
          message={error}
          onRetry={() => {
            exercises.reload();
            workouts.reload();
            records.reload();
          }}
        />
      </View>
    ) : (
      <LoadingView />
    );
  }

  const sections = buildSections(exercises.data, workouts.data, records.data);

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => String(item.exercise.id)}
      contentContainerStyle={styles.list}
      contentInsetAdjustmentBehavior="automatic"
      stickySectionHeadersEnabled={false}
      renderSectionHeader={({ section }) => <Text style={styles.sectionTitle}>{section.title}</Text>}
      renderItem={({ item, index, section }) => (
        <Pressable
          onPress={() => router.push(`/progress/${item.exercise.id}`)}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.item,
            // Les lignes d'une section forment un bloc aux coins arrondis.
            index === 0 && styles.itemFirst,
            index === section.data.length - 1 && styles.itemLast,
            pressed && styles.itemPressed,
          ]}
        >
          <View style={styles.itemText}>
            <Text style={styles.itemName}>{item.exercise.name}</Text>
            <Text style={styles.itemDetail}>
              {item.record ? plural(item.sessionCount, 'séance') : item.exercise.muscleGroup}
            </Text>
          </View>
          {item.record ? (
            <View style={styles.record}>
              <Icon name="emoji-events" color={colors.accentText} size={16} />
              <Text style={styles.recordText}>{formatSet(item.record.bestSet)}</Text>
            </View>
          ) : null}
          <Icon name="chevron-right" color={colors.muted} size={22} />
        </Pressable>
      )}
    />
  );
}

type ExerciseItem = {
  exercise: Exercise;
  /** Nombre de mes séances qui contiennent cet exercice. */
  sessionCount: number;
  /** Mon record sur cet exercice, absent si je ne l'ai jamais pratiqué. */
  record?: PersonalRecord;
};

/**
 * Deux groupes : les exercices déjà pratiqués (les plus fréquents d'abord), puis tous les autres.
 * Le nombre de séances est compté à partir de la liste des séances, qui donne le nom des exercices ;
 * le record vient de GET /api/stats/records.
 */
function buildSections(exercises: Exercise[], workouts: WorkoutSummary[], records: PersonalRecord[]) {
  const counts = new Map<string, number>();
  for (const workout of workouts) {
    for (const name of workout.exerciseNames) {
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  }
  const recordsByExerciseId = new Map(records.map((record) => [record.exercise.id, record]));

  const items: ExerciseItem[] = exercises.map((exercise) => ({
    exercise,
    sessionCount: counts.get(exercise.name) ?? 0,
    record: recordsByExerciseId.get(exercise.id),
  }));
  const practiced = items.filter((item) => item.record).sort((a, b) => b.sessionCount - a.sessionCount);
  const others = items.filter((item) => !item.record);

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
    paddingBottom: spacing.xl,
  },
  sectionTitle: {
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
    fontSize: 13,
    fontWeight: '700',
    color: colors.muted,
    textTransform: 'uppercase',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemFirst: {
    borderTopLeftRadius: cardRadius,
    borderTopRightRadius: cardRadius,
  },
  itemLast: {
    borderBottomLeftRadius: cardRadius,
    borderBottomRightRadius: cardRadius,
    borderBottomWidth: 0,
  },
  itemPressed: {
    backgroundColor: colors.primaryLight,
  },
  itemText: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  itemDetail: {
    fontSize: 13,
    color: colors.muted,
  },
  record: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.accentLight,
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  recordText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.accentText,
  },
});
