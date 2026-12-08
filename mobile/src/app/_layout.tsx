import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AuthProvider, useAuth } from '@/auth/AuthContext';
import { LoadingView } from '@/components/LoadingView';
import { colors } from '@/theme';

/**
 * Le point d'entrée de l'appli : expo-router affiche ce composant autour de tous les écrans.
 * Chaque fichier du dossier src/app est un écran, et son chemin donne la route
 * (src/app/login.tsx → /login, src/app/index.tsx → /).
 */
export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <RootNavigator />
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
        headerTitleStyle: { color: colors.text },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      {/* Écrans réservés aux utilisateurs connectés. Si guard est faux, ils sont inaccessibles
          et expo-router affiche le premier écran autorisé (ici /login). */}
      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="index" options={{ title: 'Mes séances' }} />
        <Stack.Screen name="workouts/new" options={{ title: 'Nouvelle séance' }} />
        <Stack.Screen name="workouts/[id]/index" options={{ title: 'Séance' }} />
        <Stack.Screen name="workouts/[id]/edit" options={{ title: 'Modifier la séance' }} />
        <Stack.Screen name="progress/index" options={{ title: 'Progression' }} />
        <Stack.Screen name="progress/[exerciseId]" options={{ title: 'Progression' }} />
        <Stack.Screen name="profile" options={{ title: 'Profil' }} />
      </Stack.Protected>

      {/* Écrans réservés aux visiteurs non connectés. */}
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="login" options={{ headerShown: false, title: 'Connexion' }} />
        <Stack.Screen name="register" options={{ title: 'Créer un compte' }} />
      </Stack.Protected>
    </Stack>
  );
}
