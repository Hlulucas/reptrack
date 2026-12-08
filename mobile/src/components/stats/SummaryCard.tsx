import { StyleSheet, Text, View } from 'react-native';

import type { Summary } from '@/api/types';
import { Card } from '@/components/Card';
import { colors, spacing } from '@/theme';
import { formatLongDate } from '@/utils/format';

/** Le résumé de l'activité (GET /api/stats/summary), affiché dans le profil. */
export function SummaryCard({ summary }: { summary: Summary }) {
  return (
    <Card>
      <View style={styles.tiles}>
        <Tile value={summary.workoutsThisWeek} label="cette semaine" />
        <Tile value={summary.totalWorkouts} label={summary.totalWorkouts > 1 ? 'séances' : 'séance'} />
        <Tile value={summary.totalSets} label={summary.totalSets > 1 ? 'séries' : 'série'} />
      </View>
      {summary.lastWorkoutDate ? (
        <Text style={styles.last}>Dernière séance : {formatLongDate(summary.lastWorkoutDate)}</Text>
      ) : null}
    </Card>
  );
}

function Tile({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.tile}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tiles: {
    flexDirection: 'row',
  },
  tile: {
    flex: 1,
    alignItems: 'center',
  },
  value: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
    fontVariant: ['tabular-nums'],
  },
  label: {
    fontSize: 13,
    color: colors.muted,
  },
  last: {
    marginTop: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    textAlign: 'center',
    fontSize: 14,
    color: colors.muted,
  },
});
