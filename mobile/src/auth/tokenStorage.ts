import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Nom sous lequel le jeton est enregistré sur le téléphone.
const TOKEN_KEY = 'reptrack.token';

// Sur téléphone, expo-secure-store chiffre le jeton avec le coffre-fort du système :
// Keychain sur iOS, Keystore sur Android. Les autres applis ne peuvent pas le lire.
//
// SecureStore n'existe pas dans un navigateur. Le mode web ne sert qu'à développer
// et à faire des captures d'écran : on se rabat alors sur localStorage, moins protégé.
const isWeb = Platform.OS === 'web';

export async function saveToken(token: string): Promise<void> {
  if (isWeb) {
    localStorage.setItem(TOKEN_KEY, token);
    return;
  }
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function loadToken(): Promise<string | null> {
  if (isWeb) {
    return localStorage.getItem(TOKEN_KEY);
  }
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function deleteToken(): Promise<void> {
  if (isWeb) {
    localStorage.removeItem(TOKEN_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}
