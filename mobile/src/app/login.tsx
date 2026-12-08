import { StyleSheet, Text, View } from 'react-native';

// Écran provisoire : le formulaire de connexion arrive à l'étape 10.
export default function LoginScreen() {
  return (
    <View style={styles.container}>
      <Text>RepTrack : connexion (étape 10)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
