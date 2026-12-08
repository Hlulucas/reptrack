package com.reptrack.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Corps de la requête POST /api/auth/register.
 * Les annotations sont vérifiées par @Valid dans le contrôleur, avant d'appeler le service.
 */
public record RegisterRequest(

		@NotBlank(message = "L'email est obligatoire")
		@Email(message = "L'email n'est pas valide")
		@Size(max = 255, message = "L'email est trop long")
		String email,

		// BCrypt ne prend en compte que les 72 premiers octets : on limite la longueur.
		@NotBlank(message = "Le mot de passe est obligatoire")
		@Size(min = 8, max = 64, message = "Le mot de passe doit contenir entre 8 et 64 caractères")
		String password,

		@NotBlank(message = "Le nom affiché est obligatoire")
		@Size(max = 50, message = "Le nom affiché ne doit pas dépasser 50 caractères")
		String displayName) {

	/**
	 * Constructeur compact : exécuté à la création du record, donc avant la validation.
	 * On retire les espaces en trop (souvent ajoutés par le clavier d'un téléphone).
	 */
	public RegisterRequest {
		email = email == null ? null : email.trim();
		displayName = displayName == null ? null : displayName.trim();
	}
}
