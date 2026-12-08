import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { TextField } from '@/components/TextField';
import { colors, spacing } from '@/theme';
import type { SetDraft } from './setDraft';

type SetEditorProps = {
  /** Position de la série dans la séance (0 pour la première). */
  index: number;
  draft: SetDraft;
  error?: string;
  onChange: (draft: SetDraft) => void;
  onRemove: () => void;
};

/**
 * Une série dans le formulaire de séance.
 * Exercice à répétitions : nombre de répétitions et lest facultatif. Exercice en durée : secondes.
 */
export function SetEditor({ index, draft, error, onChange, onRemove }: SetEditorProps) {
  const isDuration = draft.exerciseType === 'DURATION';

  return (
    <Card style={error ? styles.cardError : undefined}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {index + 1}. {draft.exerciseName}
        </Text>
        <Pressable
          onPress={onRemove}
          accessibilityRole="button"
          accessibilityLabel={`Supprimer la série ${index + 1}`}
          hitSlop={spacing.sm}
        >
          <Text style={styles.remove}>✕</Text>
        </Pressable>
      </View>

      <View style={styles.inputs}>
        {isDuration ? (
          <View style={styles.input}>
            <TextField
              label="Durée (secondes)"
              value={draft.durationSeconds}
              onChangeText={(text) => onChange({ ...draft, durationSeconds: text })}
              placeholder="60"
              keyboardType="number-pad"
              maxLength={5}
            />
          </View>
        ) : (
          <>
            <View style={styles.input}>
              <TextField
                label="Répétitions"
                value={draft.reps}
                onChangeText={(text) => onChange({ ...draft, reps: text })}
                placeholder="10"
                keyboardType="number-pad"
                maxLength={4}
              />
            </View>
            <View style={styles.input}>
              <TextField
                label="Lest (kg)"
                value={draft.weightKg}
                onChangeText={(text) => onChange({ ...draft, weightKg: text })}
                placeholder="Aucun"
                keyboardType="decimal-pad"
                maxLength={6}
              />
            </View>
          </>
        )}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  cardError: {
    borderColor: colors.danger,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  remove: {
    fontSize: 18,
    color: colors.muted,
    paddingHorizontal: spacing.xs,
  },
  inputs: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  input: {
    flex: 1,
  },
  error: {
    fontSize: 13,
    color: colors.danger,
  },
});
