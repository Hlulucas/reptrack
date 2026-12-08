import { Tabs } from 'expo-router/js-tabs';

import { Icon, type IconName } from '@/components/Icon';
import { colors } from '@/theme';

/**
 * Les trois onglets de l'appli, avec une barre en bas de l'écran.
 * Le dossier "(tabs)" est un groupe : les parenthèses n'apparaissent pas dans l'URL
 * ((tabs)/index.tsx → /, (tabs)/progress.tsx → /progress, (tabs)/profile.tsx → /profile).
 */
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        headerTitleStyle: { color: colors.text, fontWeight: '700' },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Séances',
          headerTitle: 'Mes séances',
          tabBarIcon: ({ focused, size }) => <TabIcon name="fitness-center" focused={focused} size={size} />,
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
