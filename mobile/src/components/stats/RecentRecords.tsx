import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { PersonalRecord } from '@/api/types';
import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { colors, spacing } from '@/theme';
import { addDays, formatSet, formatShortDate, today } from '@/utils/format';

type RecentRecordsProps = {
  /** Les records à afficher, les plus récents d'abord (ordre donné par l'API). */
  records: PersonalRecord[];
  onSelect: (record: PersonalRecord) => void;
  onSeeAll: () => void;
};

/**
 * Les derniers records personnels, mis en avant sur l'accueil.
 * Un record battu ces 7 derniers jours porte un badge « Nouveau ».
 */
export function RecentRecords({ records, onSelect, onSeeAll }: RecentRecordsProps) {
  // Les dates "AAAA-MM-JJ" se comparent comme du texte : "2026-12-02" < "2026-12-08".
  const newSince = addDays(today(), -6);

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Records récents</Text>
        <Pressable onPress={onSeeAll} accessibilityRole="link" hitSlop={spacing.sm}>
          <Text style={styles.link}>Tout voir</Text>
        </Pressable>
      </View>

      {records.map((record) => (
        <Pressable
          key={record.exercise.id}
          onPress={() => onSelect(record)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
        >
          <View style={styles.trophy}>
            <Icon name="emoji-events" color={colors.accentText} size={20} />
          </View>
          <View style={styles.text}>
            <Text style={styles.name} numberOfLines={1}>
              {record.exercise.name}
            </Text>
            {/* Le badge est sous le nom, à côté de la date : le nom garde toute la largeur. */}
            <View style={styles.meta}>
              <Text style={styles.date}>le {formatShortDate(record.bestSet.date)}</Text>
              {record.bestSet.date >= newSince ? (
                <View style={styles.newBadge}>
                  <Text style={styles.newText}>Nouveau</Text>
                </View>
              ) : null}
            </View>
          </View>
          <Text style={styles.value}>{formatSet(record.bestSet)}</Text>
        </Pressable>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 0,
    paddingVertical: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  link: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  rowPressed: {
    opacity: 0.6,
  },
  trophy: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    marginTop: 2,
  },
  date: {
    fontSize: 13,
    color: colors.muted,
  },
  newBadge: {
    backgroundColor: colors.accentLight,
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  newText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.accentText,
  },
  value: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    fontVariant: ['tabular-nums'],
  },
});
