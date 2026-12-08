import { Stack, useRouter } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { getSummary, getWorkouts } from '@/api/endpoints';
import { Button } from '@/components/Button';
import { ErrorMessage } from '@/components/ErrorMessage';
import { HeaderButton } from '@/components/HeaderButton';
import { LoadingView } from '@/components/LoadingView';
import { SummaryCard } from '@/components/stats/SummaryCard';
import { WorkoutCard } from '@/components/workout/WorkoutCard';
import { useApiData } from '@/hooks/useApiData';
import { colors, spacing } from '@/theme';

/** L'écran d'accueil : le résumé de mon activité et la liste de mes séances, des plus récentes aux plus anciennes. */
export default function WorkoutsScreen() {
  const router = useRouter();
  const { data: workouts, error, isLoading, reload } = useApiData(getWorkouts);
  // Le résumé est chargé à part : s'il échoue, la liste reste utilisable.
  const summary = useApiData(getSummary);

  function reloadAll() {
    reload();
    summary.reload();
  }

  // <Stack.Screen> placé dans l'écran permet de régler sa barre de titre (ici un bouton à droite).
  const header = (
    <Stack.Screen
      options={{ headerRight: () => <HeaderButton title="Profil" onPress={() => router.push('/profile')} /> }}
    />
  );

  // Premier chargement : indicateur, ou erreur avec un bouton pour réessayer.
  if (workouts === null) {
    return (
      <>
        {header}
        {error ? (
          <View style={styles.padded}>
            <ErrorMessage message={error} onRetry={reload} />
          </View>
        ) : (
          <LoadingView />
        )}
      </>
    );
  }

  return (
    <>
      {header}
      {/* FlatList n'affiche que les éléments visibles à l'écran : efficace même avec beaucoup de séances. */}
      <FlatList
        data={workouts}
        keyExtractor={(workout) => String(workout.id)}
        contentContainerStyle={styles.list}
        // Tirer la liste vers le bas pour la recharger
        refreshing={isLoading}
        onRefresh={reloadAll}
        ListHeaderComponent={
          <View style={styles.header}>
            {error ? <ErrorMessage message={error} onRetry={reload} /> : null}
            {summary.data ? <SummaryCard summary={summary.data} /> : null}
            <View style={styles.actions}>
              <View style={styles.action}>
                <Button title="Nouvelle séance" onPress={() => router.push('/workouts/new')} />
              </View>
              <View style={styles.action}>
                <Button title="Progression" variant="secondary" onPress={() => router.push('/progress')} />
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Aucune séance pour l'instant</Text>
            <Text style={styles.emptyText}>Enregistre ta première séance pour commencer à suivre ta progression.</Text>
          </View>
        }
        renderItem={({ item }) => <WorkoutCard workout={item} onPress={() => router.push(`/workouts/${item.id}`)} />}
      />
    </>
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
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  action: {
    flex: 1,
  },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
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
