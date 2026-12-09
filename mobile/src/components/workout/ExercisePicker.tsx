import { useMemo, useState } from 'react';
import { Modal, Platform, Pressable, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import type { Exercise } from '@/api/types';
import { ErrorMessage } from '@/components/ErrorMessage';
import { HeaderButton } from '@/components/HeaderButton';
import { LoadingView } from '@/components/LoadingView';
import { colors, radius, spacing } from '@/theme';

type ExercisePickerProps = {
  visible: boolean;
  /** Le catalogue, ou null tant qu'il n'est pas chargé. */
  exercises: Exercise[] | null;
  error: string | null;
  onRetry: () => void;
  onSelect: (exercise: Exercise) => void;
  onClose: () => void;
};

/**
 * Fenêtre plein écran (Modal) pour choisir un exercice du catalogue,
 * avec une recherche et un classement par catégorie (poussée, tirage, jambes, gainage, figures).
 */
export function ExercisePicker({ visible, exercises, error, onRetry, onSelect, onClose }: ExercisePickerProps) {
  const [search, setSearch] = useState('');

  // useMemo : on ne refait le filtrage et le regroupement que si le catalogue ou la recherche changent.
  const sections = useMemo(() => groupByCategory(filterExercises(exercises ?? [], search)), [exercises, search]);

  function select(exercise: Exercise) {
    setSearch('');
    onSelect(exercise);
  }

  return (
    // onRequestClose : bouton retour d'Android.
    // Sur le web, react-native-web attend la fin d'une animation CSS pour retirer la fenêtre,
    // ce qui échoue si la page n'est pas affichée au premier plan : on n'anime donc que sur téléphone.
    <Modal visible={visible} animationType={Platform.OS === 'web' ? 'none' : 'slide'} onRequestClose={onClose}>
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Choisir un exercice</Text>
            <HeaderButton title="Fermer" onPress={onClose} />
          </View>

          <TextInput
            style={styles.search}
            value={search}
            onChangeText={setSearch}
            placeholder="Rechercher (tractions, front lever...)"
            placeholderTextColor={colors.muted}
            autoCorrect={false}
          />

          {error ? (
            <View style={styles.padded}>
              <ErrorMessage message={error} onRetry={onRetry} />
            </View>
          ) : exercises === null ? (
            <LoadingView />
          ) : (
            <SectionList
              sections={sections}
              keyExtractor={(exercise) => String(exercise.id)}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.list}
              renderSectionHeader={({ section }) => <Text style={styles.sectionTitle}>{section.title}</Text>}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => select(item)}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}
                >
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemType}>{item.type === 'DURATION' ? 'Durée' : 'Répétitions'}</Text>
                </Pressable>
              )}
              ListEmptyComponent={<Text style={styles.empty}>Aucun exercice ne correspond à « {search} ».</Text>}
            />
          )}
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

/** Minuscules et sans accents : « Équilibre » et « equilibre » doivent se trouver. */
function simplify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[àâä]/g, 'a')
    .replace(/[éèêë]/g, 'e')
    .replace(/[îï]/g, 'i')
    .replace(/[ôö]/g, 'o')
    .replace(/[ùûü]/g, 'u')
    .replace(/ç/g, 'c');
}

function filterExercises(exercises: Exercise[], search: string): Exercise[] {
  const query = simplify(search.trim());
  if (query === '') {
    return exercises;
  }
  return exercises.filter(
    (exercise) => simplify(exercise.name).includes(query) || simplify(exercise.category).includes(query),
  );
}

/** L'ordre des catégories dans la liste : celui d'une séance type de callisthénie. */
const CATEGORY_ORDER = ['Poussée', 'Tirage', 'Jambes', 'Gainage', 'Figures'];

/** Position d'une catégorie dans CATEGORY_ORDER ; une catégorie inconnue passe à la fin. */
function categoryRank(category: string): number {
  const index = CATEGORY_ORDER.indexOf(category);
  return index === -1 ? CATEGORY_ORDER.length : index;
}

/** Regroupe les exercices par catégorie, au format attendu par SectionList. */
function groupByCategory(exercises: Exercise[]): { title: string; data: Exercise[] }[] {
  const groups = new Map<string, Exercise[]>();
  for (const exercise of exercises) {
    const group = groups.get(exercise.category) ?? [];
    group.push(exercise);
    groups.set(exercise.category, group);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => categoryRank(a) - categoryRank(b) || a.localeCompare(b, 'fr'))
    .map(([title, data]) => ({ title, data }));
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  search: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  padded: {
    padding: spacing.md,
  },
  list: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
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
  itemType: {
    fontSize: 13,
    color: colors.muted,
  },
  empty: {
    marginTop: spacing.lg,
    textAlign: 'center',
    color: colors.muted,
  },
});
