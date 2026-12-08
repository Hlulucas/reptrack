import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { WorkoutSummary } from '@/api/types';
import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { colors, radius, spacing } from '@/theme';
import {
  capitalize,
  formatLongDate,
  formatShortMonth,
  formatWeekday,
  parseIsoDate,
  plural,
} from '@/utils/format';

type WorkoutCardProps = {
  workout: WorkoutSummary;
  onPress: () => void;
};

/** Une séance dans la liste : badge de date, exercices pratiqués, jour, nombre de séries et début des notes. */
export function WorkoutCard({ workout, onPress }: WorkoutCardProps) {
  const exercises = workout.exerciseNames.join(', ');
  const sets = plural(workout.setCount, 'série');

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      // Le lecteur d'écran lit une phrase complète plutôt que « DÉC. 8 » puis le reste.
      accessibilityLabel={`${capitalize(formatLongDate(workout.date))} : ${exercises}, ${sets}`}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Card style={styles.card}>
        <View style={styles.dateBadge}>
          <Text style={styles.month}>{formatShortMonth(workout.date).toUpperCase()}</Text>
          <Text style={styles.day}>{parseIsoDate(workout.date).getDate()}</Text>
        </View>

        <View style={styles.body}>
          <Text style={styles.exercises} numberOfLines={2}>
            {exercises}
          </Text>
          <Text style={styles.meta}>
            {capitalize(formatWeekday(workout.date))} · {sets}
          </Text>
          {workout.notes ? (
            <Text style={styles.notes} numberOfLines={1}>
              {workout.notes}
            </Text>
          ) : null}
        </View>

        <Icon name="chevron-right" color={colors.muted} size={22} />
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.7,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  dateBadge: {
    width: 52,
    paddingVertical: spacing.sm,
    borderRadius: radius,
    borderCurve: 'continuous',
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
  },
  month: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  day: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.primaryDark,
    fontVariant: ['tabular-nums'],
  },
  body: {
    flex: 1,
    gap: 2,
  },
  exercises: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  meta: {
    fontSize: 14,
    color: colors.muted,
  },
  notes: {
    fontSize: 14,
    color: colors.muted,
    fontStyle: 'italic',
  },
});
