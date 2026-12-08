import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';
import { Button } from './Button';

type ErrorMessageProps = {
  message: string;
  /** Si fourni, affiche un bouton « Réessayer ». */
  onRetry?: () => void;
};

/** Un encadré rouge qui affiche une erreur, avec un bouton pour réessayer si besoin. */
export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <View style={styles.container} accessibilityRole="alert">
      <Text style={styles.text}>{message}</Text>
      {onRetry ? <Button title="Réessayer" variant="danger" onPress={onRetry} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.dangerLight,
    borderRadius: radius,
    padding: spacing.md,
    gap: spacing.sm,
  },
  text: {
    color: colors.danger,
    fontSize: 15,
  },
});
