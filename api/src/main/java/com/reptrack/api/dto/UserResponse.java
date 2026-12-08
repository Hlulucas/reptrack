package com.reptrack.api.dto;

import com.reptrack.api.entity.User;

/**
 * Un utilisateur tel que renvoyé par l'API : jamais le hachage du mot de passe.
 */
public record UserResponse(Long id, String email, String displayName) {

	public static UserResponse from(User user) {
		return new UserResponse(user.getId(), user.getEmail(), user.getDisplayName());
	}
}
