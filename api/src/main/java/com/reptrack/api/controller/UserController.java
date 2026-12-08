package com.reptrack.api.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.reptrack.api.dto.UserResponse;
import com.reptrack.api.service.UserService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

/**
 * Informations sur l'utilisateur connecté.
 */
@RestController
@RequestMapping("/api/me")
@Tag(name = "Utilisateur")
public class UserController {

	private final UserService userService;

	public UserController(UserService userService) {
		this.userService = userService;
	}

	/**
	 * GET /api/me
	 * @AuthenticationPrincipal donne le jeton déjà vérifié par Spring Security ;
	 * son "subject" contient l'id de l'utilisateur.
	 */
	@GetMapping
	@Operation(summary = "Utilisateur connecté")
	public UserResponse me(@AuthenticationPrincipal Jwt jwt) {
		return userService.getUser(Long.valueOf(jwt.getSubject()));
	}
}
