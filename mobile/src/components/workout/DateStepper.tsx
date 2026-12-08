import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';
import { addDays, capitalize, formatLongDate, today } from '@/utils/format';

type DateStepperProps = {
  /** La date au format "AAAA-MM-JJ". */
  value: string;
  onChange: (isoDate: string) => void;
};

/**
 * Choix de la date de la séance avec deux flèches (jour précédent / jour suivant).
 * Plus simple qu'un calendrier, et sans dépendance : une séance se saisit le jour même
 * ou quelques jours après. On ne peut pas choisir une date future.
 */
export function DateStepper({ value, onChange }: DateStepperProps) {
  // Les dates "AAAA-MM-JJ" se comparent correctement comme du texte.
  const isTodayOrLater = value >= today();

  return (
    <View style={styles.container}>
      <ArrowButton label="‹" accessibilityLabel="Jour précédent" onPress={() => onChange(addDays(value, -1))} />
      <View style={styles.center}>
        <Text style={styles.date}>{capitalize(formatLongDate(value))}</Text>
        {isTodayOrLater ? (
          <Text style={styles.hint}>Aujourd'hui</Text>
        ) : (
          <Pressable onPress={() => onChange(today())} accessibilityRole="button" hitSlop={spacing.sm}>
            <Text style={styles.link}>Revenir à aujourd'hui</Text>
          </Pressable>
        )}
      </View>
      <ArrowButton
        label="›"
        accessibilityLabel="Jour suivant"
        disabled={isTodayOrLater}
        onPress={() => onChange(addDays(value, 1))}
      />
    </View>
  );
}

type ArrowButtonProps = {
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
  disabled?: boolean;
};

function ArrowButton({ label, accessibilityLabel, onPress, disabled = false }: ArrowButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.arrow, (pressed || disabled) && styles.dimmed]}
    >
      <Text style={styles.arrowText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  date: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  hint: {
    fontSize: 13,
    color: colors.muted,
  },
  link: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: '600',
  },
  arrow: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowText: {
    fontSize: 26,
    lineHeight: 30,
    color: colors.primary,
    fontWeight: '600',
  },
  dimmed: {
    opacity: 0.4,
  },
});
