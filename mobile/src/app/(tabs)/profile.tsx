import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { getSummary } from '@/api/endpoints';
import { useAuth } from '@/auth/AuthContext';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { SummaryCard } from '@/components/stats/SummaryCard';
import { useApiData } from '@/hooks/useApiData';
import { colors, spacing } from '@/theme';
import { confirmAction } from '@/utils/confirm';

/** L'onglet Profil : l'utilisateur connecté, son activité et la déconnexion. */
export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const summary = useApiData(getSummary);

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
    <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
      <Card style={styles.identity}>
        <View style={styles.avatar}>
          <Text style={styles.initials}>{initials(user?.displayName ?? '')}</Text>
        </View>
        <View style={styles.identityText}>
          <Text style={styles.name}>{user?.displayName}</Text>
          <Text style={styles.email} selectable>
            {user?.email}
          </Text>
        </View>
      </Card>

      {summary.data ? (
        <>
          <Text style={styles.sectionTitle}>Mon activité</Text>
          <SummaryCard summary={summary.data} />
        </>
      ) : null}

      <Button title="Se déconnecter" icon="logout" variant="danger" onPress={handleSignOut} />
    </ScrollView>
  );
}

/** "Alex Martin" → "AM", "alex" → "A" : les initiales affichées dans la pastille. */
function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter((word) => word !== '')
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    gap: spacing.md,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  identityText: {
    flex: 1,
    gap: 2,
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
  sectionTitle: {
    marginTop: spacing.sm,
    marginLeft: spacing.xs,
    fontSize: 13,
    fontWeight: '700',
    color: colors.muted,
    textTransform: 'uppercase',
  },
});
