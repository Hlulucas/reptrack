import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { detailedErrorMessage } from '@/api/ApiError';
import { getExercises } from '@/api/endpoints';
import type { Exercise, Workout, WorkoutInput } from '@/api/types';
import { Button } from '@/components/Button';
import { ErrorMessage } from '@/components/ErrorMessage';
import { FormLayout } from '@/components/FormLayout';
import { TextField } from '@/components/TextField';
import { useApiData } from '@/hooks/useApiData';
import { colors, spacing } from '@/theme';
import { formatLongDate, today } from '@/utils/format';
import { DateStepper } from './DateStepper';
import { ExercisePicker } from './ExercisePicker';
import { RestTimer } from './RestTimer';
import { SetEditor } from './SetEditor';
import { copyDraft, draftFromSet, draftToInput, newDraft, validateDraft, type SetDraft } from './setDraft';

type WorkoutFormProps = {
  /** La séance à modifier ; absente pour une nouvelle séance. */
  initialWorkout?: Workout;
  /** Une ancienne séance à refaire : on reprend ses séries, avec la date du jour et sans les notes. */
  template?: Workout;
  /** Affiche le minuteur de repos en bas de l'écran (pendant la séance, pas pour corriger une séance passée). */
  showRestTimer?: boolean;
  submitLabel: string;
  /** Envoie la séance à l'API. En cas d'erreur, la promesse est rejetée et le formulaire l'affiche. */
  onSubmit: (input: WorkoutInput) => Promise<void>;
};

/**
 * Le formulaire d'une séance, partagé par la création et la modification :
 * date, notes, et la liste des séries.
 */
export function WorkoutForm({ initialWorkout, template, showRestTimer = false, submitLabel, onSubmit }: WorkoutFormProps) {
  const [date, setDate] = useState(initialWorkout?.date ?? today());
  const [notes, setNotes] = useState(initialWorkout?.notes ?? '');
  // La fonction passée à useState n'est appelée qu'au premier affichage.
  // Séries de départ : celles de la séance modifiée, ou celles de la séance à refaire, ou aucune.
  const [sets, setSets] = useState<SetDraft[]>(() => (initialWorkout ?? template)?.sets.map(draftFromSet) ?? []);
  // Erreur de chaque série, rangée par sa clé locale.
  const [setErrors, setSetErrors] = useState<Record<number, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const exercises = useApiData(getExercises);

  // Les mises à jour utilisent la forme setSets(current => ...) : on part toujours de la liste à jour.
  function addExercise(exercise: Exercise) {
    setSets((current) => [...current, newDraft(exercise)]);
    setIsPickerOpen(false);
  }

  function repeatLastSet() {
    setSets((current) => [...current, copyDraft(current[current.length - 1])]);
  }

  function updateSet(updated: SetDraft) {
    setSets((current) => current.map((draft) => (draft.key === updated.key ? updated : draft)));
    // La série vient d'être modifiée : son ancienne erreur n'est plus d'actualité.
    setSetErrors((current) => {
      const copy = { ...current };
      delete copy[updated.key];
      return copy;
    });
  }

  function removeSet(key: number) {
    setSets((current) => current.filter((draft) => draft.key !== key));
  }

  async function handleSubmit() {
    setError(null);

    const errors: Record<number, string> = {};
    for (const draft of sets) {
      const message = validateDraft(draft);
      if (message !== null) {
        errors[draft.key] = message;
      }
    }
    setSetErrors(errors);

    if (sets.length === 0) {
      setError('Ajoute au moins une série.');
      return;
    }
    if (Object.keys(errors).length > 0) {
      setError('Certaines séries sont incomplètes.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        date,
        notes: notes.trim() === '' ? null : notes.trim(),
        sets: sets.map(draftToInput),
      });
      // Succès : l'écran parent change de page. On laisse le bouton désactivé pour éviter un double envoi.
    } catch (e) {
      setError(detailedErrorMessage(e));
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <FormLayout>
        <View style={styles.field}>
          <Text style={styles.label}>Date</Text>
          <DateStepper value={date} onChange={setDate} />
        </View>

        <TextField
          label="Notes (facultatif)"
          value={notes}
          onChangeText={setNotes}
          placeholder="Ressenti, objectif, conditions..."
          multiline
          maxLength={1000}
          style={styles.notes}
        />

        <Text style={styles.sectionTitle}>Séries {sets.length > 0 ? `(${sets.length})` : ''}</Text>
        {sets.length === 0 ? (
          <Text style={styles.hint}>Ajoute un exercice pour saisir ta première série.</Text>
        ) : null}
        {template ? (
          <Text style={styles.hint}>
            Séries reprises de la séance du {formatLongDate(template.date)} : ajuste-les à ce que tu fais aujourd'hui.
          </Text>
        ) : null}

        {sets.map((draft, index) => (
          <SetEditor
            key={draft.key}
            index={index}
            draft={draft}
            error={setErrors[draft.key]}
            onChange={updateSet}
            onRemove={() => removeSet(draft.key)}
          />
        ))}

        <Button title="Ajouter un exercice" variant="secondary" onPress={() => setIsPickerOpen(true)} />
        {sets.length > 0 ? (
          <Button title="Refaire la dernière série" variant="secondary" onPress={repeatLastSet} />
        ) : null}

        {/* L'erreur s'affiche juste au-dessus du bouton : là où l'utilisateur regarde quand il valide. */}
        <View style={styles.submit}>
          {error ? <ErrorMessage message={error} /> : null}
          <Button title={submitLabel} onPress={handleSubmit} loading={isSubmitting} />
        </View>
      </FormLayout>

      {/* En dehors de la zone qui défile : le minuteur reste visible en bas de l'écran. */}
      {showRestTimer ? <RestTimer /> : null}

      <ExercisePicker
        visible={isPickerOpen}
        exercises={exercises.data}
        error={exercises.error}
        onRetry={exercises.reload}
        onSelect={addExercise}
        onClose={() => setIsPickerOpen(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.xs,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  notes: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  sectionTitle: {
    marginTop: spacing.sm,
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  hint: {
    color: colors.muted,
    fontSize: 15,
  },
  submit: {
    marginTop: spacing.md,
    gap: spacing.md,
  },
});
