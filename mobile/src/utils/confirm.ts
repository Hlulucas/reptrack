import { Alert, Platform } from 'react-native';

/**
 * Demande une confirmation avant une action irréversible (suppression, déconnexion).
 * Renvoie une promesse : true si l'utilisateur confirme, false sinon.
 *
 * Alert.alert affiche la boîte de dialogue native du téléphone, mais ne fait rien dans un navigateur :
 * en mode web, on utilise window.confirm.
 */
export function confirmAction(title: string, message: string, confirmLabel: string): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  }

  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: 'Annuler', style: 'cancel', onPress: () => resolve(false) },
        { text: confirmLabel, style: 'destructive', onPress: () => resolve(true) },
      ],
      // Android : un appui à côté de la boîte la ferme, ce qui revient à annuler.
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
