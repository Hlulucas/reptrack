import { StyleSheet, Text, View } from 'react-native';

// Écran provisoire : le formulaire d'inscription arrive à l'étape 10.
export default function RegisterScreen() {
  return (
    <View style={styles.container}>
      <Text>Inscription (étape 10)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
