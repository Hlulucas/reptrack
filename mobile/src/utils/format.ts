// Fonctions d'affichage : dates, durées, séries. Tout est en français.

const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MONTHS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
];

/**
 * Transforme "2026-12-08" en objet Date, à minuit heure locale.
 * (new Date("2026-12-08") lirait la date en UTC, ce qui peut décaler d'un jour selon le fuseau.)
 */
export function parseIsoDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** Transforme une Date en "AAAA-MM-JJ", le format attendu par l'API. */
export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** La date du jour au format "AAAA-MM-JJ". */
export function today(): string {
  return toIsoDate(new Date());
}

/** Ajoute (ou retire, si négatif) des jours à une date "AAAA-MM-JJ". */
export function addDays(isoDate: string, days: number): string {
  const date = parseIsoDate(isoDate);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

/** "2026-12-08" → "mardi 8 décembre 2026" */
export function formatLongDate(isoDate: string): string {
  const date = parseIsoDate(isoDate);
  return `${DAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

const SHORT_MONTHS = [
  'janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin',
  'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.',
];

/** "2026-12-08" → "8 déc." (pour les graphiques et les listes compactes) */
export function formatShortDate(isoDate: string): string {
  const date = parseIsoDate(isoDate);
  return `${date.getDate()} ${SHORT_MONTHS[date.getMonth()]}`;
}

/** "2026-12-08" → "déc." (pour le badge de date des séances) */
export function formatShortMonth(isoDate: string): string {
  return SHORT_MONTHS[parseIsoDate(isoDate).getMonth()];
}

/** "2026-12-08" → "mardi" ; l'année est ajoutée si ce n'est pas l'année en cours ("mardi 2025"). */
export function formatWeekday(isoDate: string): string {
  const date = parseIsoDate(isoDate);
  const weekday = DAYS[date.getDay()];
  return date.getFullYear() === new Date().getFullYear() ? weekday : `${weekday} ${date.getFullYear()}`;
}

/** 90 → "1:30", 5 → "0:05" (affichage d'un compte à rebours) */
export function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

/** 90 → "1 min 30 s", 45 → "45 s", 120 → "2 min" */
export function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) {
    return `${seconds} s`;
  }
  return seconds === 0 ? `${minutes} min` : `${minutes} min ${seconds} s`;
}

/** 7.5 → "7,5 kg" (virgule décimale à la française) */
export function formatWeight(weightKg: number): string {
  return `${String(weightKg).replace('.', ',')} kg`;
}

/**
 * Le résumé d'une série : "10 rép. · +7,5 kg", "12 rép." ou "1 min 30 s".
 * Le lest est précédé d'un "+" : il s'ajoute au poids du corps.
 */
export function formatSet(set: { reps: number | null; weightKg: number | null; durationSeconds: number | null }): string {
  if (set.durationSeconds !== null) {
    return formatDuration(set.durationSeconds);
  }
  const reps = `${set.reps} rép.`;
  return set.weightKg ? `${reps} · +${formatWeight(set.weightKg)}` : reps;
}

/** Le volume d'une séance : "22 rép." (exercice à répétitions) ou "2 min 30 s" (exercice en durée). */
export function formatVolume(volume: number, exerciseType: 'REPS' | 'DURATION'): string {
  return exerciseType === 'DURATION' ? formatDuration(volume) : `${volume} rép.`;
}

/** "mardi 8 décembre" → "Mardi 8 décembre" */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** 1 → "1 série", 3 → "3 séries" */
export function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return `${count} ${count > 1 ? pluralForm : singular}`;
}
