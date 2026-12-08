import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { getExerciseProgress } from '@/api/endpoints';
import { Card } from '@/components/Card';
import { ErrorMessage } from '@/components/ErrorMessage';
import { LoadingView } from '@/components/LoadingView';
import { VolumeChart } from '@/components/stats/VolumeChart';
import { useApiData } from '@/hooks/useApiData';
import { colors, radius, spacing } from '@/theme';
import { capitalize, formatLongDate, formatSet, formatVolume, formatWeight, plural } from '@/utils/format';

/** La progression sur un exercice (route /progress/9) : meilleure série, graphique et historique. */
export default function ExerciseProgressScreen() {
  const router = useRouter();
  const { exerciseId } = useLocalSearchParams<{ exerciseId: string }>();
  const id = Number(exerciseId);

  const loadProgress = useCallback(() => getExerciseProgress(id), [id]);
  const { data: progress, error, reload } = useApiData(loadProgress);

  if (progress === null) {
    return error ? (
      <View style={styles.padded}>
        <ErrorMessage message={error} onRetry={reload} />
      </View>
    ) : (
      <LoadingView />
    );
  }

  const { exercise, bestSet, sessions } = progress;
  const volumeLabel = exercise.type === 'DURATION' ? 'Durée totale par séance' : 'Répétitions par séance';

  return (
    <>
      <Stack.Screen options={{ title: exercise.name }} />
      <ScrollView contentContainerStyle={styles.content}>
        {bestSet === null ? (
          <Card>
            <Text style={styles.emptyTitle}>Pas encore de séance</Text>
            <Text style={styles.muted}>
              Ajoute une série de {exercise.name.toLowerCase()} à une séance pour suivre ta progression.
            </Text>
          </Card>
        ) : (
          <>
            <Card>
              <Text style={styles.label}>Meilleure série</Text>
              <Text style={styles.best}>{formatSet(bestSet)}</Text>
              <Text style={styles.muted}>
                le {formatLongDate(bestSet.date)} · {plural(progress.sessionCount, 'séance')} au total
              </Text>
            </Card>

            <Card>
              <Text style={styles.label}>{volumeLabel}</Text>
              <VolumeChart sessions={sessions} exerciseType={exercise.type} />
            </Card>

            <Text style={styles.sectionTitle}>Historique</Text>
            {/* Les séances les plus récentes d'abord ; un appui ouvre la séance. */}
            {[...sessions].reverse().map((session) => (
              <Pressable
                key={session.workoutId}
                onPress={() => router.push(`/workouts/${session.workoutId}`)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
              >
                <View style={styles.rowText}>
                  <Text style={styles.rowDate}>{capitalize(formatLongDate(session.date))}</Text>
                  <Text style={styles.muted}>
                    {plural(session.setCount, 'série')}
                    {session.maxWeightKg ? ` · jusqu'à +${formatWeight(session.maxWeightKg)}` : ''}
                  </Text>
                </View>
                <Text style={styles.rowVolume}>{formatVolume(session.volume, exercise.type)}</Text>
              </Pressable>
            ))}
          </>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  padded: {
    padding: spacing.md,
  },
  content: {
    padding: spacing.md,
    gap: spacing.md,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.muted,
    textTransform: 'uppercase',
  },
  best: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.text,
  },
  muted: {
    fontSize: 14,
    color: colors.muted,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  sectionTitle: {
    marginTop: spacing.sm,
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  rowPressed: {
    backgroundColor: colors.primaryLight,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowDate: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  rowVolume: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
});
