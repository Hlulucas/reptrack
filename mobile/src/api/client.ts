import { ApiError } from './ApiError';

// Adresse de l'API, lue dans le fichier mobile/.env (EXPO_PUBLIC_API_URL).
// Expo remplace process.env.EXPO_PUBLIC_... par sa valeur au moment de construire l'appli.
const API_URL = process.env.EXPO_PUBLIC_API_URL;

// Au-delà de ce délai, on abandonne la requête (mauvaise adresse, API arrêtée, autre réseau Wi-Fi...).
const TIMEOUT_MS = 10_000;

// Le jeton JWT de l'utilisateur connecté, ajouté à chaque requête. C'est AuthContext qui le renseigne.
let authToken: string | null = null;

// Fonction appelée quand l'API refuse le jeton (401), par exemple parce qu'il a expiré.
let unauthorizedHandler: (() => void) | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

/**
 * Envoie une requête à l'API et renvoie le JSON de la réponse.
 * En cas d'erreur, lève une ApiError avec un message lisible.
 */
async function request<T>(method: HttpMethod, path: string, body?: unknown): Promise<T> {
  if (!API_URL) {
    throw new ApiError(0, "L'adresse de l'API n'est pas configurée : renseigne EXPO_PUBLIC_API_URL dans mobile/.env.");
  }

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  // AbortController permet d'annuler la requête si elle dure trop longtemps.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    // fetch échoue seulement quand le serveur n'a pas répondu du tout.
    throw new ApiError(
      0,
      "Impossible de joindre le serveur. Vérifie que l'API est lancée et que le téléphone est sur le même Wi-Fi que le PC.",
    );
  } finally {
    clearTimeout(timer);
  }

  // 204 No Content (après une suppression) : il n'y a pas de corps à lire.
  if (response.status === 204) {
    return undefined as T;
  }

  // Le corps peut être vide ou ne pas être du JSON : dans ce cas on garde null.
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Un 401 alors qu'on envoyait un jeton : la session n'est plus valable, on déconnecte.
    // (Sans jeton, un 401 veut dire "mauvais mot de passe" : on laisse l'écran afficher l'erreur.)
    if (response.status === 401 && authToken && unauthorizedHandler) {
      unauthorizedHandler();
    }
    throw new ApiError(response.status, data?.detail ?? `Erreur ${response.status}`, data?.errors ?? {});
  }

  return data as T;
}

/** Raccourcis pour chaque méthode HTTP. */
export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body: unknown) => request<T>('PUT', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
};
