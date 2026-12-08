import { ScrollView, StyleSheet, Text } from 'react-native';

import { useAuth } from '@/auth/AuthContext';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { colors, spacing } from '@/theme';
import { confirmAction } from '@/utils/confirm';

/** Le profil : l'utilisateur connecté et la déconnexion. */
export default function ProfileScreen() {
  const { user, signOut } = useAuth();

  async function handleSignOut() {
    const confirmed = await confirmAction(
      'Se déconnecter ?',
      'Il faudra saisir à nouveau ton email et ton mot de passe.',
      'Se déconnecter',
    );
    if (confirmed) {
      // Le jeton est effacé : Stack.Protected ramène automatiquement à l'écran de connexion.
      await signOut();
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Card>
        <Text style={styles.name}>{user?.displayName}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </Card>
      <Button title="Se déconnecter" variant="danger" onPress={handleSignOut} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    gap: spacing.md,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  email: {
    fontSize: 15,
    color: colors.muted,
  },
});
