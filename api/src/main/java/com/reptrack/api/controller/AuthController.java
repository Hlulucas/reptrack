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

import jakarta.validation.Valid;

/**
 * Routes publiques d'inscription et de connexion.
 * Un contrôleur reste mince : il reçoit la requête, la fait valider, appelle le service et renvoie le résultat.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

	private final AuthService authService;

	public AuthController(AuthService authService) {
		this.authService = authService;
	}

	/** POST /api/auth/register : crée un compte et renvoie directement un jeton (201 Created). */
	@PostMapping("/register")
	@ResponseStatus(HttpStatus.CREATED)
	public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
		return authService.register(request);
	}

	/** POST /api/auth/login : vérifie l'email et le mot de passe, renvoie un jeton. */
	@PostMapping("/login")
	public AuthResponse login(@Valid @RequestBody LoginRequest request) {
		return authService.login(request);
	}
}
