package com.reptrack.api;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

/**
 * Vérifie que l'application démarre : tous les beans se créent
 * et les migrations Flyway s'appliquent sans erreur.
 */
@SpringBootTest
@ActiveProfiles("test")
class RepTrackApplicationTests {

	@Test
	void contextLoads() {
	}

}
