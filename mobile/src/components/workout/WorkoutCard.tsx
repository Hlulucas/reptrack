import { Pressable, StyleSheet, Text } from 'react-native';

import type { WorkoutSummary } from '@/api/types';
import { Card } from '@/components/Card';
import { colors } from '@/theme';
import { capitalize, formatLongDate, plural } from '@/utils/format';

type WorkoutCardProps = {
  workout: WorkoutSummary;
  onPress: () => void;
};

/** Une séance dans la liste : date, exercices pratiqués, nombre de séries et début des notes. */
export function WorkoutCard({ workout, onPress }: WorkoutCardProps) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => pressed && styles.pressed}>
      <Card>
        <Text style={styles.date}>{capitalize(formatLongDate(workout.date))}</Text>
        <Text style={styles.exercises} numberOfLines={2}>
          {workout.exerciseNames.join(', ')}
        </Text>
        <Text style={styles.meta}>{plural(workout.setCount, 'série')}</Text>
        {workout.notes ? (
          <Text style={styles.notes} numberOfLines={1}>
            {workout.notes}
          </Text>
        ) : null}
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.7,
  },
  date: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  exercises: {
    fontSize: 15,
    color: colors.text,
  },
  meta: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  notes: {
    fontSize: 14,
    color: colors.muted,
    fontStyle: 'italic',
  },
});
