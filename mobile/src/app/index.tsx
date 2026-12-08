import { Stack, useRouter } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { getWorkouts } from '@/api/endpoints';
import { Button } from '@/components/Button';
import { ErrorMessage } from '@/components/ErrorMessage';
import { HeaderButton } from '@/components/HeaderButton';
import { LoadingView } from '@/components/LoadingView';
import { WorkoutCard } from '@/components/workout/WorkoutCard';
import { useApiData } from '@/hooks/useApiData';
import { colors, spacing } from '@/theme';

/** L'écran d'accueil : la liste de mes séances, de la plus récente à la plus ancienne. */
export default function WorkoutsScreen() {
  const router = useRouter();
  const { data: workouts, error, isLoading, reload } = useApiData(getWorkouts);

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
        onRefresh={reload}
        ListHeaderComponent={
          <View style={styles.header}>
            {error ? <ErrorMessage message={error} onRetry={reload} /> : null}
            <Button title="Nouvelle séance" onPress={() => router.push('/workouts/new')} />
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
