package com.reptrack.api.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * Corps de la requête POST /api/auth/login.
 */
public record LoginRequest(

		@NotBlank(message = "L'email est obligatoire")
		String email,

		@NotBlank(message = "Le mot de passe est obligatoire")
		String password) {

	/** Retire les espaces autour de l'email, comme à l'inscription. */
	public LoginRequest {
		email = email == null ? null : email.trim();
	}
}
