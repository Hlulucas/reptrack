import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiError, errorMessage } from '@/api/ApiError';
import { useAuth } from '@/auth/AuthContext';
import { Button } from '@/components/Button';
import { ErrorMessage } from '@/components/ErrorMessage';
import { FormLayout } from '@/components/FormLayout';
import { Icon } from '@/components/Icon';
import { TextField } from '@/components/TextField';
import { cardRadius, colors, spacing } from '@/theme';

export default function LoginScreen() {
  const { signIn } = useAuth();

  // Un état par champ : le composant est réaffiché à chaque frappe ("composant contrôlé").
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    setError(null);
    setFieldErrors({});

    // Vérification rapide avant d'appeler l'API (l'API revérifie tout de son côté).
    if (email.trim() === '' || password === '') {
      setError('Renseigne ton email et ton mot de passe.');
      return;
    }

    setIsSubmitting(true);
    try {
      await signIn({ email: email.trim(), password });
      // Rien d'autre à faire : l'utilisateur est maintenant connu, Stack.Protected affiche ses séances.
    } catch (e) {
      setError(errorMessage(e));
      if (e instanceof ApiError) {
        setFieldErrors(e.fieldErrors);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <FormLayout>
        <View style={styles.header}>
          {/* Le logo : une icône de gymnastique dans un carré arrondi aux couleurs de l'appli. */}
          <View style={styles.logo}>
            <Icon name="sports-gymnastics" color="#FFFFFF" size={40} />
          </View>
          <Text style={styles.title} accessibilityRole="header">
            RepTrack
          </Text>
          <Text style={styles.subtitle}>Note tes séances de callisthénie et suis ta progression, des tractions au front lever.</Text>
        </View>

        {error ? <ErrorMessage message={error} /> : null}

        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          error={fieldErrors.email}
          placeholder="prenom@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
        />
        <TextField
          label="Mot de passe"
          value={password}
          onChangeText={setPassword}
          error={fieldErrors.password}
          secureTextEntry
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
        />

        <Button title="Se connecter" onPress={handleSubmit} loading={isSubmitting} />

        <View style={styles.footer}>
          <Text style={styles.footerText}>Pas encore de compte ?</Text>
          <Link href="/register" style={styles.link}>
            Créer un compte
          </Link>
        </View>
      </FormLayout>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    marginTop: spacing.xl,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  logo: {
    width: 72,
    height: 72,
    marginBottom: spacing.sm,
    borderRadius: cardRadius + 4,
    borderCurve: 'continuous',
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 6px 16px rgba(37, 99, 235, 0.35)',
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: colors.text,
  },
  subtitle: {
    fontSize: 16,
    color: colors.muted,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  footerText: {
    color: colors.muted,
    fontSize: 15,
  },
  link: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '600',
  },
});
