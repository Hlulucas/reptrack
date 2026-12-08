import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { ComponentProps } from 'react';

/** Le nom d'une icône de la famille Material Icons (catalogue : https://icons.expo.fyi). */
export type IconName = ComponentProps<typeof MaterialIcons>['name'];

type IconProps = {
  name: IconName;
  color: ComponentProps<typeof MaterialIcons>['color'];
  size?: number;
};

/**
 * Une icône Material Icons (paquet @expo/vector-icons).
 * Toutes les icônes de l'appli passent par ce composant : une seule famille d'icônes, choisie à un seul endroit.
 * Les icônes sont décoratives (aria-hidden) : le texte à côté porte l'information pour le lecteur d'écran.
 */
export function Icon({ name, color, size = 20 }: IconProps) {
  return <MaterialIcons name={name} color={color} size={size} aria-hidden />;
}
