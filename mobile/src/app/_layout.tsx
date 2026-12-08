import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';

import { AuthProvider, useAuth } from '@/auth/AuthContext';
import { LoadingView } from '@/components/LoadingView';
import { colors, maxContentWidth } from '@/theme';

/**
 * Le point d'entrée de l'appli : expo-router affiche ce composant autour de tous les écrans.
 * Chaque fichier du dossier src/app est un écran, et son chemin donne la route
 * (src/app/login.tsx → /login, src/app/workouts/new.tsx → /workouts/new).
 */
export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      {/* Sur un grand écran (navigateur d'ordinateur, tablette), l'appli reste une colonne centrée,
          comme sur un téléphone. Sur un téléphone, la colonne prend toute la largeur. */}
      <View style={styles.page}>
        <View style={styles.app}>
          <RootNavigator />
        </View>
      </View>
    </AuthProvider>
  );
}

function RootNavigator() {
  const { user, isRestoring } = useAuth();

  // Tant qu'on ne sait pas si un jeton est enregistré, on n'affiche aucun écran.
  if (isRestoring) {
    return <LoadingView />;
  }

  const isSignedIn = user !== null;

  return (
    // Stack : une pile d'écrans, chaque nouvel écran s'empile au-dessus du précédent (bouton retour).
    <Stack
      screenOptions={{
        headerTintColor: colors.primary,
        headerTitleStyle: { color: colors.text, fontWeight: '700' },
        // Bouton retour réduit à la flèche (sur iOS, il afficherait sinon le titre de l'écran précédent).
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      {/* Écrans réservés aux utilisateurs connectés. Si guard est faux, ils sont inaccessibles
          et expo-router affiche le premier écran autorisé (ici /login). */}
      <Stack.Protected guard={isSignedIn}>
        {/* Le groupe (tabs) contient les trois onglets ; ils ont leur propre barre de titre. */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="workouts/new" options={{ title: 'Nouvelle séance' }} />
        <Stack.Screen name="workouts/[id]/index" options={{ title: 'Séance' }} />
        <Stack.Screen name="workouts/[id]/edit" options={{ title: 'Modifier la séance' }} />
        <Stack.Screen name="progress/[exerciseId]" options={{ title: 'Progression' }} />
      </Stack.Protected>

      {/* Écrans réservés aux visiteurs non connectés. */}
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="login" options={{ headerShown: false, title: 'Connexion' }} />
        <Stack.Screen name="register" options={{ title: 'Créer un compte' }} />
      </Stack.Protected>
    </Stack>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.page,
  },
  app: {
    flex: 1,
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
});
