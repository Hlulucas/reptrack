package com.reptrack.api.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.reptrack.api.entity.User;

/**
 * Accès à la table "users".
 * Spring Data génère l'implémentation : le nom de la méthode suffit à écrire la requête.
 */
public interface UserRepository extends JpaRepository<User, Long> {

	/** select * from users where email = ? */
	Optional<User> findByEmail(String email);

	/** select count(*) > 0 from users where email = ? */
	boolean existsByEmail(String email);
}
