import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { ApiError, errorMessage } from '@/api/ApiError';
import { useAuth } from '@/auth/AuthContext';
import { Button } from '@/components/Button';
import { ErrorMessage } from '@/components/ErrorMessage';
import { FormLayout } from '@/components/FormLayout';
import { TextField } from '@/components/TextField';
import { colors } from '@/theme';

// Mêmes limites que l'API (RegisterRequest.java), pour prévenir l'utilisateur avant l'envoi.
const PASSWORD_MIN_LENGTH = 8;

export default function RegisterScreen() {
  const { signUp } = useAuth();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  /** Vérifications côté appli : des messages immédiats, sans attendre l'API. */
  function validate(): Record<string, string> {
    const errors: Record<string, string> = {};
    if (displayName.trim() === '') {
      errors.displayName = 'Le nom affiché est obligatoire';
    }
    if (email.trim() === '') {
      errors.email = "L'email est obligatoire";
    }
    if (password.length < PASSWORD_MIN_LENGTH) {
      errors.password = `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères`;
    }
    if (passwordConfirmation !== password) {
      errors.passwordConfirmation = 'Les deux mots de passe ne correspondent pas';
    }
    return errors;
  }

  async function handleSubmit() {
    setError(null);
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await signUp({ displayName: displayName.trim(), email: email.trim(), password });
      // Inscription réussie : l'utilisateur est connecté et arrive sur ses séances.
    } catch (e) {
      // Par exemple 409 « Cet email est déjà utilisé », ou 400 avec une erreur par champ.
      setError(errorMessage(e));
      if (e instanceof ApiError) {
        setFieldErrors(e.fieldErrors);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <FormLayout>
      <Text style={styles.intro}>Crée ton compte pour enregistrer tes séances et suivre ta progression.</Text>

      {error ? <ErrorMessage message={error} /> : null}

      <TextField
        label="Nom affiché"
        value={displayName}
        onChangeText={setDisplayName}
        error={fieldErrors.displayName}
        placeholder="Ton prénom ou un pseudo"
        autoComplete="name"
        maxLength={50}
      />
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
      />
      <TextField
        label="Mot de passe"
        value={password}
        onChangeText={setPassword}
        error={fieldErrors.password}
        placeholder={`${PASSWORD_MIN_LENGTH} caractères minimum`}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        maxLength={64}
      />
      <TextField
        label="Confirmer le mot de passe"
        value={passwordConfirmation}
        onChangeText={setPasswordConfirmation}
        error={fieldErrors.passwordConfirmation}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        maxLength={64}
        returnKeyType="done"
        onSubmitEditing={handleSubmit}
      />

      <Button title="Créer mon compte" onPress={handleSubmit} loading={isSubmitting} />
    </FormLayout>
  );
}

const styles = StyleSheet.create({
  intro: {
    fontSize: 15,
    color: colors.muted,
  },
});
