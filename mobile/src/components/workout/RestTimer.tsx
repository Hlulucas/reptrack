import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, Vibration, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { colors, radius, spacing } from '@/theme';
import { formatClock, formatDuration } from '@/utils/format';

/** Durées de repos proposées, en secondes. */
const PRESETS = [60, 90, 120, 180];

/** Temps ajouté par le bouton « +15 s », en secondes. */
const EXTRA_SECONDS = 15;

/**
 * Minuteur de repos entre deux séries, affiché en bas du formulaire de séance.
 *
 * On retient l'heure de fin du repos (endsAt) plutôt que de retirer 1 à un compteur chaque seconde :
 * si le téléphone met l'appli en pause (écran éteint, autre appli), le temps restant reste juste au retour.
 */
export function RestTimer() {
  // Marge du bas de l'écran (barre de geste des téléphones récents).
  const insets = useSafeAreaInsets();
  // Heure de fin du repos en millisecondes (comme Date.now()), ou null si le minuteur est arrêté.
  const [endsAt, setEndsAt] = useState<number | null>(null);
  // Durée totale du repos en cours, pour la barre de progression.
  const [totalSeconds, setTotalSeconds] = useState(0);
  // L'heure actuelle, relue régulièrement pour réafficher le temps restant.
  const [now, setNow] = useState(() => Date.now());
  // Vrai juste après la fin d'un repos, pour afficher « Repos terminé ».
  const [isFinished, setIsFinished] = useState(false);

  // Pendant le repos, on relit l'heure 4 fois par seconde (une fois par seconde, l'affichage pourrait sauter un chiffre).
  // La fonction renvoyée par useEffect arrête l'intervalle quand le repos s'arrête ou quand on quitte l'écran.
  useEffect(() => {
    if (endsAt === null) {
      return;
    }
    const interval = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= endsAt) {
        setEndsAt(null);
        setIsFinished(true);
        // Deux vibrations : attendre 0 ms, vibrer 400 ms, attendre 200 ms, vibrer 400 ms (Android).
        Vibration.vibrate([0, 400, 200, 400]);
      }
    }, 250);
    return () => clearInterval(interval);
  }, [endsAt]);

  function start(seconds: number) {
    const current = Date.now();
    setNow(current);
    setEndsAt(current + seconds * 1000);
    setTotalSeconds(seconds);
    setIsFinished(false);
  }

  function addTime() {
    setEndsAt((current) => (current === null ? null : current + EXTRA_SECONDS * 1000));
    setTotalSeconds((current) => current + EXTRA_SECONDS);
  }

  const barStyle = [styles.bar, { paddingBottom: spacing.sm + insets.bottom }];

  // Repos en cours : temps restant, barre de progression, « +15 s » et « Arrêter ».
  if (endsAt !== null) {
    const remaining = Math.max(0, Math.ceil((endsAt - now) / 1000));
    const progress = totalSeconds > 0 ? remaining / totalSeconds : 0;

    return (
      <View style={barStyle}>
        <View style={styles.track}>
          <View style={[styles.trackFill, { width: `${progress * 100}%` }]} />
        </View>
        <View style={styles.row}>
          <View style={styles.label}>
            <Icon name="timer" color={colors.primary} size={22} />
            <Text style={styles.countdown} accessibilityLabel={`Repos : ${formatDuration(remaining)} restantes`}>
              {formatClock(remaining)}
            </Text>
          </View>
          <Chip title={`+${EXTRA_SECONDS} s`} onPress={addTime} accessibilityLabel={`Ajouter ${EXTRA_SECONDS} secondes`} />
          <Chip title="Arrêter" onPress={() => setEndsAt(null)} />
        </View>
      </View>
    );
  }

  // Minuteur arrêté : choix de la durée du prochain repos.
  // La barre de progression reste là mais invisible : la hauteur ne change pas quand le repos démarre.
  return (
    <View style={barStyle}>
      <View style={[styles.track, styles.trackHidden]} />
      <View style={styles.row}>
        <View style={styles.label}>
          <Icon name={isFinished ? 'check-circle' : 'timer'} color={isFinished ? colors.accentText : colors.muted} size={22} />
          <Text style={[styles.labelText, isFinished && styles.finishedText]}>
            {isFinished ? 'Repos fini !' : 'Repos'}
          </Text>
        </View>
        {PRESETS.map((seconds) => (
          <Chip
            key={seconds}
            title={formatClock(seconds)}
            onPress={() => start(seconds)}
            accessibilityLabel={`Lancer un repos de ${formatDuration(seconds)}`}
          />
        ))}
      </View>
    </View>
  );
}

type ChipProps = {
  title: string;
  onPress: () => void;
  accessibilityLabel?: string;
};

/** Un petit bouton arrondi de la barre du minuteur. */
function Chip({ title, onPress, accessibilityLabel }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}
    >
      <Text style={styles.chipText}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  labelText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.muted,
  },
  finishedText: {
    color: colors.accentText,
  },
  countdown: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
    // Chiffres de même largeur : le temps ne « tremble » pas en défilant.
    fontVariant: ['tabular-nums'],
  },
  track: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.primaryLight,
    overflow: 'hidden',
  },
  trackHidden: {
    backgroundColor: 'transparent',
  },
  trackFill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  chip: {
    minHeight: 40,
    minWidth: 52,
    paddingHorizontal: spacing.sm,
    borderRadius: radius,
    borderCurve: 'continuous',
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipPressed: {
    opacity: 0.6,
  },
  chipText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primaryDark,
    fontVariant: ['tabular-nums'],
  },
});
