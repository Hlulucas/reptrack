/**
 * Erreur levée quand un appel à l'API échoue.
 *
 * L'API renvoie ses erreurs au format ProblemDetail (RFC 9457), par exemple :
 * { "status": 400, "title": "Bad Request", "detail": "Certains champs sont invalides",
 *   "errors": { "email": "L'email n'est pas valide" } }
 *
 * - status : le code HTTP (0 si le serveur n'a pas répondu du tout) ;
 * - message : le "detail" de l'API, déjà rédigé en français pour l'utilisateur ;
 * - fieldErrors : les erreurs par champ, pour les afficher sous chaque champ d'un formulaire.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

/** Le message à montrer à l'utilisateur, quelle que soit l'erreur attrapée. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  return 'Une erreur inattendue est survenue.';
}

/**
 * Le message suivi des erreurs par champ, une par ligne.
 * Utile quand les champs en erreur ne sont pas affichés un par un (par exemple "sets[2].reps").
 */
export function detailedErrorMessage(error: unknown): string {
  if (error instanceof ApiError && Object.keys(error.fieldErrors).length > 0) {
    return [error.message, ...Object.values(error.fieldErrors)].join('\n');
  }
  return errorMessage(error);
}
