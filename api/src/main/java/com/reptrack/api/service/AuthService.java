package com.reptrack.api.service;

import java.util.Locale;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.reptrack.api.dto.AuthResponse;
import com.reptrack.api.dto.LoginRequest;
import com.reptrack.api.dto.RegisterRequest;
import com.reptrack.api.dto.UserResponse;
import com.reptrack.api.entity.User;
import com.reptrack.api.exception.ConflictException;
import com.reptrack.api.exception.UnauthorizedException;
import com.reptrack.api.repository.UserRepository;

/**
 * Inscription et connexion.
 */
@Service
public class AuthService {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final TokenService tokenService;

	// Injection par constructeur : Spring fournit les trois dépendances.
	public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, TokenService tokenService) {
		this.userRepository = userRepository;
		this.passwordEncoder = passwordEncoder;
		this.tokenService = tokenService;
	}

	@Transactional
	public AuthResponse register(RegisterRequest request) {
		String email = normalizeEmail(request.email());
		if (userRepository.existsByEmail(email)) {
			throw new ConflictException("Un compte existe déjà avec cet email");
		}
		String passwordHash = passwordEncoder.encode(request.password());
		User user = userRepository.save(new User(email, passwordHash, request.displayName()));
		return new AuthResponse(tokenService.createToken(user), UserResponse.from(user));
	}

	@Transactional(readOnly = true)
	public AuthResponse login(LoginRequest request) {
		// Même message que l'email existe ou non : on ne révèle pas quels emails ont un compte.
		User user = userRepository.findByEmail(normalizeEmail(request.email()))
				.filter(found -> passwordEncoder.matches(request.password(), found.getPasswordHash()))
				.orElseThrow(() -> new UnauthorizedException("Email ou mot de passe incorrect"));
		return new AuthResponse(tokenService.createToken(user), UserResponse.from(user));
	}

	/** "Alice@Example.COM" et "alice@example.com" désignent le même compte. */
	private String normalizeEmail(String email) {
		return email.toLowerCase(Locale.ROOT);
	}
}
