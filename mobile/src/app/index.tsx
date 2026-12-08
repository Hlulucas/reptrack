import { Button, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/auth/AuthContext';

// Écran provisoire : la liste des séances arrive à l'étape 11.
export default function HomeScreen() {
  const { user, signOut } = useAuth();

  return (
    <View style={styles.container}>
      <Text>Connecté en tant que {user?.displayName}</Text>
      <Button title="Se déconnecter" onPress={signOut} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
});
