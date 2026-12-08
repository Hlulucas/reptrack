package com.reptrack.api.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.reptrack.api.dto.AuthResponse;
import com.reptrack.api.dto.LoginRequest;
import com.reptrack.api.dto.RegisterRequest;
import com.reptrack.api.service.AuthService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

/**
 * Routes publiques d'inscription et de connexion.
 * Un contrôleur reste mince : il reçoit la requête, la fait valider, appelle le service et renvoie le résultat.
 */
@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentification", description = "Inscription et connexion (routes publiques)")
@SecurityRequirements // vide : ces routes ne demandent pas de jeton (pas de cadenas dans Swagger)
public class AuthController {

	private final AuthService authService;

	public AuthController(AuthService authService) {
		this.authService = authService;
	}

	/** POST /api/auth/register : crée un compte et renvoie directement un jeton (201 Created). */
	@PostMapping("/register")
	@ResponseStatus(HttpStatus.CREATED)
	@Operation(summary = "Créer un compte", description = "Renvoie directement un jeton JWT.")
	public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
		return authService.register(request);
	}

	/** POST /api/auth/login : vérifie l'email et le mot de passe, renvoie un jeton. */
	@PostMapping("/login")
	@Operation(summary = "Se connecter", description = "Renvoie un jeton JWT à envoyer ensuite dans l'en-tête Authorization.")
	public AuthResponse login(@Valid @RequestBody LoginRequest request) {
		return authService.login(request);
	}
}
