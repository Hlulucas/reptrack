package com.reptrack.api.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.reptrack.api.dto.UserResponse;
import com.reptrack.api.exception.NotFoundException;
import com.reptrack.api.repository.UserRepository;

/**
 * Informations sur l'utilisateur connecté.
 */
@Service
public class UserService {

	private final UserRepository userRepository;

	public UserService(UserRepository userRepository) {
		this.userRepository = userRepository;
	}

	@Transactional(readOnly = true)
	public UserResponse getUser(Long userId) {
		return userRepository.findById(userId)
				.map(UserResponse::from)
				.orElseThrow(() -> new NotFoundException("Utilisateur introuvable"));
	}
}
