import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/Icon';
import { colors } from '@/theme';

/**
 * Les trois onglets de l'appli, avec une barre en bas de l'écran.
 * Le dossier "(tabs)" est un groupe : les parenthèses n'apparaissent pas dans l'URL
 * ((tabs)/index.tsx → /, (tabs)/progress.tsx → /progress, (tabs)/profile.tsx → /profile).
 */
export default function TabsLayout() {
  // Marges de sécurité de l'écran (barre de geste en bas des téléphones récents).
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        // Barre un peu plus haute que celle par défaut (49 px), qui coupait le bas des libellés dans le navigateur.
        // Quand on fixe la hauteur, il faut y ajouter soi-même la marge du bas de l'écran.
        tabBarStyle: { height: 60 + insets.bottom, paddingTop: 4 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        headerTitleStyle: { color: colors.text, fontWeight: '700' },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Séances',
          headerTitle: 'Mes séances',
          tabBarIcon: ({ focused, size }) => <TabIcon name="sports-gymnastics" focused={focused} size={size} />,
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Progression',
          tabBarIcon: ({ focused, size }) => <TabIcon name="insights" focused={focused} size={size} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({ focused, size }) => <TabIcon name="person" focused={focused} size={size} />,
        }}
      />
    </Tabs>
  );
}

/** L'icône d'un onglet : bleue quand l'onglet est affiché, grise sinon. */
function TabIcon({ name, focused, size }: { name: IconName; focused: boolean; size: number }) {
  return <Icon name={name} color={focused ? colors.primary : colors.muted} size={size} />;
}
