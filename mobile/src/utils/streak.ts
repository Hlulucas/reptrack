// Régularité : semaines d'affilée avec au moins une séance, et jours d'entraînement de la semaine.
// Les semaines vont du lundi au dimanche, comme dans le résumé calculé par l'API.

import { addDays, parseIsoDate, today } from './format';

/** Le lundi de la semaine d'une date : "2026-12-10" (jeudi) → "2026-12-07". */
export function mondayOf(isoDate: string): string {
  // getDay() : 0 = dimanche, 1 = lundi... 6 = samedi. (getDay() + 6) % 7 donne 0 pour lundi, 6 pour dimanche.
  const daysSinceMonday = (parseIsoDate(isoDate).getDay() + 6) % 7;
  return addDays(isoDate, -daysSinceMonday);
}

/**
 * Nombre de semaines d'affilée avec au moins une séance, en remontant depuis la semaine en cours.
 * Si la semaine en cours n'a pas encore de séance, la série n'est pas perdue pour autant
 * (la semaine n'est pas finie) : on compte alors à partir de la semaine dernière.
 */
export function weekStreak(workoutDates: string[], todayIso: string = today()): number {
  // Un Set (ensemble) des lundis des semaines où il y a eu au moins une séance.
  const trainedWeeks = new Set(workoutDates.map(mondayOf));

  let week = mondayOf(todayIso);
  if (!trainedWeeks.has(week)) {
    week = addDays(week, -7);
  }

  let streak = 0;
  while (trainedWeeks.has(week)) {
    streak++;
    week = addDays(week, -7);
  }
  return streak;
}

/** Pour chaque jour de la semaine en cours, du lundi au dimanche : y a-t-il eu une séance ce jour-là ? */
export function trainedDaysThisWeek(workoutDates: string[], todayIso: string = today()): boolean[] {
  const monday = mondayOf(todayIso);
  const dates = new Set(workoutDates);
  return [0, 1, 2, 3, 4, 5, 6].map((offset) => dates.has(addDays(monday, offset)));
}

/** Position du jour dans la semaine : 0 pour lundi, 6 pour dimanche. */
export function weekdayIndex(isoDate: string): number {
  return (parseIsoDate(isoDate).getDay() + 6) % 7;
}
