import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { errorMessage } from '@/api/ApiError';

/**
 * Charge des données depuis l'API quand l'écran s'affiche, et à chaque fois qu'on y revient.
 * Exemple : après avoir créé une séance puis être revenu à la liste, la liste est rechargée.
 *
 * Utilisation : const { data, error, isLoading, reload } = useApiData(getWorkouts);
 *
 * Attention : la fonction "load" doit rester la même d'un affichage à l'autre (fonction du module
 * ou useCallback), sinon le chargement recommencerait sans fin.
 */
export function useApiData<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setData(await load());
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setIsLoading(false);
    }
  }, [load]);

  // useFocusEffect : comme useEffect, mais relancé à chaque fois que l'écran redevient visible.
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return { data, error, isLoading, reload };
}
