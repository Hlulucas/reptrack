package com.reptrack.api.dto;

/**
 * Réponse de l'inscription et de la connexion : le jeton JWT et l'utilisateur connecté.
 * L'appli mobile garde le jeton et l'envoie ensuite dans l'en-tête "Authorization: Bearer <jeton>".
 */
public record AuthResponse(String token, UserResponse user) {
}
