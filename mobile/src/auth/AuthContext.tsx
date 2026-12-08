import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import { ApiError } from '@/api/ApiError';
import { setAuthToken, setUnauthorizedHandler } from '@/api/client';
import { getMe, login, register } from '@/api/endpoints';
import type { AuthResponse, LoginInput, RegisterInput, User } from '@/api/types';
import { deleteToken, loadToken, saveToken } from './tokenStorage';

/**
 * Ce que le contexte d'authentification met à disposition de tous les écrans.
 */
type AuthContextValue = {
  /** L'utilisateur connecté, ou null si personne n'est connecté. */
  user: User | null;
  /** Vrai au lancement de l'appli, le temps de relire le jeton enregistré. */
  isRestoring: boolean;
  signIn: (input: LoginInput) => Promise<void>;
  signUp: (input: RegisterInput) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Fournit l'état de connexion à toute l'appli (il entoure la navigation dans app/_layout.tsx).
 * Un contexte React évite de passer "user" en paramètre d'écran en écran.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);

  const signOut = useCallback(async () => {
    setAuthToken(null);
    setUser(null);
    await deleteToken();
  }, []);

  // Au lancement : on relit le jeton enregistré et on demande à l'API qui est connecté.
  // GET /api/me vérifie au passage que le jeton est encore valable (signature, expiration).
  useEffect(() => {
    async function restoreSession() {
      try {
        const token = await loadToken();
        if (token) {
          setAuthToken(token);
          setUser(await getMe());
        }
      } catch (error) {
        setAuthToken(null);
        // Jeton refusé (expiré, clé changée...) : on l'efface. Si le serveur est simplement
        // injoignable, on le garde : l'utilisateur pourra se reconnecter plus tard.
        if (error instanceof ApiError && error.status === 401) {
          await deleteToken();
        }
      } finally {
        setIsRestoring(false);
      }
    }
    restoreSession();
  }, []);

  // Si l'API refuse le jeton pendant l'utilisation, on revient à l'écran de connexion.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      signOut();
    });
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  // Après une connexion ou une inscription réussie : on garde le jeton et l'utilisateur.
  async function startSession(response: AuthResponse) {
    await saveToken(response.token);
    setAuthToken(response.token);
    setUser(response.user);
  }

  async function signIn(input: LoginInput) {
    await startSession(await login(input));
  }

  async function signUp(input: RegisterInput) {
    await startSession(await register(input));
  }

  return (
    <AuthContext.Provider value={{ user, isRestoring, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Donne accès à l'état de connexion depuis n'importe quel écran. */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error('useAuth doit être utilisé à l\'intérieur de <AuthProvider>');
  }
  return context;
}
