import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, spacing } from '@/theme';

/** Un bouton texte pour la barre de titre (par exemple « Profil » ou « Modifier »). */
export function HeaderButton({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" hitSlop={spacing.sm} style={styles.button}>
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: spacing.sm,
  },
  text: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
});
