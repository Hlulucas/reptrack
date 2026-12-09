import { useRouter } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { getPersonalRecords, getSummary, getWorkouts } from '@/api/endpoints';
import { Button } from '@/components/Button';
import { ErrorMessage } from '@/components/ErrorMessage';
import { Icon } from '@/components/Icon';
import { LoadingView } from '@/components/LoadingView';
import { ActivityCard } from '@/components/stats/ActivityCard';
import { RecentRecords } from '@/components/stats/RecentRecords';
import { WorkoutCard } from '@/components/workout/WorkoutCard';
import { useApiData } from '@/hooks/useApiData';
import { colors, spacing } from '@/theme';

/** Nombre de records affichés sur l'accueil (l'onglet Progression les montre tous). */
const RECENT_RECORDS_COUNT = 3;

/**
 * L'onglet Séances (route /) : la régularité de la semaine, les derniers records
 * et la liste de mes séances, des plus récentes aux plus anciennes.
 */
export default function WorkoutsScreen() {
  const router = useRouter();
  const { data: workouts, error, isLoading, reload } = useApiData(getWorkouts);
  // Le résumé et les records sont chargés à part : si l'un échoue, la liste reste utilisable.
  const summary = useApiData(getSummary);
  const records = useApiData(getPersonalRecords);

  function reloadAll() {
    reload();
    summary.reload();
    records.reload();
  }

  // Premier chargement : indicateur, ou erreur avec un bouton pour réessayer.
  if (workouts === null) {
    return error ? (
      <View style={styles.padded}>
        <ErrorMessage message={error} onRetry={reload} />
      </View>
    ) : (
      <LoadingView />
    );
  }

  const recentRecords = records.data?.slice(0, RECENT_RECORDS_COUNT) ?? [];

  return (
    // FlatList n'affiche que les éléments visibles à l'écran : efficace même avec beaucoup de séances.
    <FlatList
      data={workouts}
      keyExtractor={(workout) => String(workout.id)}
      contentContainerStyle={styles.list}
      contentInsetAdjustmentBehavior="automatic"
      // Tirer la liste vers le bas pour la recharger
      refreshing={isLoading}
      onRefresh={reloadAll}
      ListHeaderComponent={
        <View style={styles.header}>
          {error ? <ErrorMessage message={error} onRetry={reload} /> : null}
          <ActivityCard workouts={workouts} summary={summary.data} />
          <Button title="Nouvelle séance" icon="add" onPress={() => router.push('/workouts/new')} />
          {recentRecords.length > 0 ? (
            <RecentRecords
              records={recentRecords}
              onSelect={(record) => router.push(`/progress/${record.exercise.id}`)}
              onSeeAll={() => router.navigate('/progress')}
            />
          ) : null}
          {workouts.length > 0 ? <Text style={styles.sectionTitle}>Historique</Text> : null}
        </View>
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Icon name="sports-gymnastics" color={colors.primary} size={32} />
          </View>
          <Text style={styles.emptyTitle}>Aucune séance pour l'instant</Text>
          <Text style={styles.emptyText}>Enregistre ta première séance pour commencer à suivre ta progression.</Text>
        </View>
      }
      renderItem={({ item }) => <WorkoutCard workout={item} onPress={() => router.push(`/workouts/${item.id}`)} />}
    />
  );
}

const styles = StyleSheet.create({
  padded: {
    padding: spacing.md,
  },
  list: {
    padding: spacing.md,
    gap: spacing.md,
  },
  header: {
    gap: spacing.md,
  },
  sectionTitle: {
    marginTop: spacing.sm,
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
  },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  emptyText: {
    fontSize: 15,
    color: colors.muted,
    textAlign: 'center',
  },
});
