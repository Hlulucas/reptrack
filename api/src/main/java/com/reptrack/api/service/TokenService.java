package com.reptrack.api.service;

import java.time.Instant;

import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

import com.reptrack.api.config.JwtProperties;
import com.reptrack.api.entity.User;

/**
 * Crée les jetons JWT donnés à l'utilisateur à l'inscription et à la connexion.
 */
@Service
public class TokenService {

	/** Émetteur écrit dans chaque jeton, et vérifié à la réception (voir SecurityConfig). */
	public static final String ISSUER = "reptrack-api";

	private final JwtEncoder jwtEncoder;
	private final JwtProperties jwtProperties;

	public TokenService(JwtEncoder jwtEncoder, JwtProperties jwtProperties) {
		this.jwtEncoder = jwtEncoder;
		this.jwtProperties = jwtProperties;
	}

	public String createToken(User user) {
		Instant now = Instant.now();
		// Les "claims" sont les informations contenues dans le jeton. Elles sont lisibles par
		// n'importe qui (encodage Base64, pas chiffrement) : on n'y met donc rien de secret.
		JwtClaimsSet claims = JwtClaimsSet.builder()
				.issuer(ISSUER)
				.issuedAt(now)
				.expiresAt(now.plus(jwtProperties.expiration()))
				.subject(user.getId().toString()) // qui est l'utilisateur : son id
				.claim("email", user.getEmail())
				.build();
		// HS256 : signature HMAC-SHA256 avec la clé secrète. Sans la clé, impossible de modifier le jeton.
		JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
		return jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
	}
}
