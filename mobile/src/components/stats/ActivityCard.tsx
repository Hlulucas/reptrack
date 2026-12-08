import { StyleSheet, Text, View } from 'react-native';

import type { Summary, WorkoutSummary } from '@/api/types';
import { Icon } from '@/components/Icon';
import { colors, spacing } from '@/theme';
import { plural, today } from '@/utils/format';
import { trainedDaysThisWeek, weekdayIndex, weekStreak } from '@/utils/streak';

const DAY_LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const DAY_NAMES = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];

type ActivityCardProps = {
  workouts: WorkoutSummary[];
  /** Le résumé calculé par l'API, ou null tant qu'il n'est pas chargé (ou s'il a échoué). */
  summary: Summary | null;
};

/**
 * Le bandeau de l'accueil : la série de semaines d'affilée, les jours d'entraînement de la semaine
 * et les chiffres du résumé (GET /api/stats/summary).
 * La série et les jours sont calculés dans l'appli, à partir des dates des séances déjà chargées.
 */
export function ActivityCard({ workouts, summary }: ActivityCardProps) {
  const todayIso = today();
  const dates = workouts.map((workout) => workout.date);
  const streak = weekStreak(dates, todayIso);
  const trainedDays = trainedDaysThisWeek(dates, todayIso);
  const todayIndex = weekdayIndex(todayIso);
  const hasTrainedThisWeek = trainedDays.some((trained) => trained);

  let title: string;
  let subtitle: string;
  if (workouts.length === 0) {
    title = 'Bienvenue !';
    subtitle = 'Enregistre ta première séance pour lancer ta série.';
  } else if (streak === 0) {
    title = 'Nouvelle série à lancer';
    subtitle = "Une séance cette semaine, et c'est reparti.";
  } else {
    title = `${plural(streak, 'semaine')} d'affilée`;
    subtitle = hasTrainedThisWeek
      ? 'Au moins une séance chaque semaine : continue !'
      : 'Fais une séance cette semaine pour garder ta série.';
  }

  // Ce que lit le lecteur d'écran pour la rangée des jours (les pastilles seules ne disent rien).
  const trainedDayNames = DAY_NAMES.filter((_, index) => trainedDays[index]);
  const weekLabel =
    trainedDayNames.length > 0
      ? `Cette semaine, séance ${trainedDayNames.join(', ')}`
      : 'Pas encore de séance cette semaine';

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={[styles.badge, streak === 0 && styles.badgeOff]}>
          <Icon name="local-fire-department" color={streak > 0 ? colors.hero : colors.heroMuted} size={26} />
        </View>
        <View style={styles.titles}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
      </View>

      <View style={styles.week} accessible accessibilityLabel={weekLabel}>
        {DAY_LETTERS.map((letter, index) => {
          const isTrained = trainedDays[index];
          const isToday = index === todayIndex;
          return (
            <View key={index} style={styles.day}>
              <Text style={[styles.dayLetter, isToday && styles.dayLetterToday]}>{letter}</Text>
              <View
                style={[
                  styles.dot,
                  isTrained && styles.dotTrained,
                  isToday && !isTrained && styles.dotToday,
                  index > todayIndex && styles.dotFuture,
                ]}
              >
                {isTrained ? <Icon name="check" color="#FFFFFF" size={18} /> : null}
              </View>
            </View>
          );
        })}
      </View>

      {summary ? (
        <View style={styles.stats}>
          <Stat value={summary.workoutsThisWeek} label="cette semaine" />
          <Stat value={summary.totalWorkouts} label={summary.totalWorkouts > 1 ? 'séances' : 'séance'} />
          <Stat value={summary.totalSets} label={summary.totalSets > 1 ? 'séries' : 'série'} />
        </View>
      ) : null}
    </View>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.hero,
    borderRadius: 20,
    borderCurve: 'continuous',
    padding: 20,
    gap: 20,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  badge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeOff: {
    backgroundColor: colors.heroLine,
  },
  titles: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.heroText,
  },
  subtitle: {
    fontSize: 14,
    color: colors.heroMuted,
  },
  week: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  day: {
    alignItems: 'center',
    gap: 6,
  },
  dayLetter: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.heroMuted,
  },
  dayLetterToday: {
    color: colors.accent,
  },
  dot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: colors.heroLine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotTrained: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dotToday: {
    borderColor: colors.accent,
  },
  dotFuture: {
    opacity: 0.5,
  },
  stats: {
    flexDirection: 'row',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.heroLine,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.heroText,
    // Chiffres de même largeur : les nombres ne "sautent" pas quand ils changent.
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontSize: 13,
    color: colors.heroMuted,
  },
});
