import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { cardRadius, cardShadow, colors, spacing } from '@/theme';

/** Un bloc blanc aux coins arrondis, avec une ombre légère, pour regrouper des informations. */
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: cardRadius,
    // Coins "continus" (arrondi plus doux, comme les icônes d'iPhone) ; ignoré sur Android et le web.
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.border,
    boxShadow: cardShadow,
    padding: spacing.md,
    gap: spacing.sm,
  },
});
