import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ExerciseType, ProgressSession } from '@/api/types';
import { colors, spacing } from '@/theme';
import { formatShortDate, formatVolume } from '@/utils/format';

// Nombre de séances affichées : les plus récentes. L'historique complet est dans la liste sous le graphique.
const MAX_BARS = 10;
const CHART_HEIGHT = 140;

type VolumeChartProps = {
  /** Les séances, dans l'ordre chronologique (comme les renvoie l'API). Au moins une. */
  sessions: ProgressSession[];
  exerciseType: ExerciseType;
};

/**
 * Histogramme du volume par séance, dessiné avec de simples View (pas de bibliothèque de graphiques) :
 * la hauteur de chaque barre est proportionnelle au volume de la séance.
 * Appuyer sur une barre affiche sa date et sa valeur au-dessus du graphique.
 */
export function VolumeChart({ sessions, exerciseType }: VolumeChartProps) {
  const visible = sessions.slice(-MAX_BARS);
  const maxVolume = Math.max(...visible.map((session) => session.volume));
  const maxIndex = visible.findIndex((session) => session.volume === maxVolume);
  const lastIndex = visible.length - 1;

  // Par défaut, la séance la plus récente est sélectionnée.
  const [selectedIndex, setSelectedIndex] = useState(lastIndex);
  const selected = visible[Math.min(selectedIndex, lastIndex)];

  return (
    <View style={styles.container}>
      <Text style={styles.caption}>
        {formatShortDate(selected.date)} : <Text style={styles.captionValue}>{formatVolume(selected.volume, exerciseType)}</Text>
      </Text>

      <View style={styles.plot}>
        {visible.map((session, index) => {
          const height = Math.max(4, (session.volume / maxVolume) * CHART_HEIGHT);
          // Valeurs écrites seulement sur la meilleure et la dernière séance, pour rester lisible.
          const showValue = index === maxIndex || index === lastIndex;
          const isSelected = index === selectedIndex;
          return (
            <Pressable
              key={session.workoutId}
              style={styles.slot}
              onPress={() => setSelectedIndex(index)}
              accessibilityRole="button"
              accessibilityLabel={`${formatShortDate(session.date)} : ${formatVolume(session.volume, exerciseType)}`}
            >
              {showValue ? (
                <Text style={styles.value}>
                  {exerciseType === 'DURATION' ? `${session.volume} s` : session.volume}
                </Text>
              ) : null}
              <View style={[styles.bar, { height }, !isSelected && styles.barDimmed]} />
            </Pressable>
          );
        })}
      </View>

      <View style={styles.axis}>
        <Text style={styles.axisLabel}>{formatShortDate(visible[0].date)}</Text>
        <Text style={styles.axisLabel}>{formatShortDate(visible[lastIndex].date)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  caption: {
    fontSize: 14,
    color: colors.muted,
  },
  captionValue: {
    fontWeight: '700',
    color: colors.text,
  },
  plot: {
    height: CHART_HEIGHT + 20,
    flexDirection: 'row',
    alignItems: 'flex-end',
    // La ligne de base : un trait fin et discret
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  slot: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 1,
  },
  bar: {
    width: '100%',
    maxWidth: 24,
    backgroundColor: colors.primary,
    // Bout arrondi en haut, carré sur la ligne de base
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  barDimmed: {
    opacity: 0.45,
  },
  value: {
    marginBottom: 2,
    fontSize: 11,
    fontWeight: '600',
    color: colors.text,
  },
  axis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  axisLabel: {
    fontSize: 12,
    color: colors.muted,
  },
});
