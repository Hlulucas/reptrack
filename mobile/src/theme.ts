// Couleurs, espacements et formes communs à tous les écrans : on les change à un seul endroit.

export const colors = {
  primary: '#2563EB',
  primaryDark: '#1E40AF',
  primaryLight: '#DBEAFE',
  background: '#F1F5F9',
  card: '#FFFFFF',
  text: '#0F172A',
  muted: '#475569',
  border: '#E2E8F0',
  danger: '#DC2626',
  dangerLight: '#FEE2E2',
  // Le bandeau sombre de l'accueil (régularité de la semaine)
  hero: '#0F172A',
  heroText: '#FFFFFF',
  heroMuted: '#CBD5E1',
  heroLine: '#334155',
  // Records et série de semaines : une couleur chaude, réservée à ces informations
  accent: '#F59E0B',
  accentLight: '#FEF3C7',
  accentText: '#B45309',
  // Fond autour de l'appli sur un grand écran (navigateur d'ordinateur, tablette)
  page: '#CBD5E1',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

/** Arrondi des champs et des boutons. */
export const radius = 12;

/** Arrondi des cartes, un peu plus grand. */
export const cardRadius = 16;

/** Ombre légère des cartes (propriété CSS boxShadow, comprise par React Native et par le navigateur). */
export const cardShadow = '0 1px 2px rgba(15, 23, 42, 0.06), 0 2px 6px rgba(15, 23, 42, 0.04)';

/** Largeur maximale de l'appli : au-delà, elle reste une colonne centrée. */
export const maxContentWidth = 600;
