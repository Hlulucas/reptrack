import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';

import { spacing } from '@/theme';

/**
 * Conteneur des écrans de formulaire :
 * - KeyboardAvoidingView remonte le contenu quand le clavier s'ouvre (nécessaire sur iOS) ;
 * - ScrollView permet de faire défiler un formulaire plus haut que l'écran ;
 * - keyboardShouldPersistTaps="handled" : un appui sur un bouton fonctionne même clavier ouvert.
 */
export function FormLayout({ children }: { children: ReactNode }) {
  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
});
