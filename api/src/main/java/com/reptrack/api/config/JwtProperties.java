package com.reptrack.api.config;

import java.time.Duration;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Réglages des jetons JWT, lus dans application.properties (préfixe "reptrack.jwt").
 *
 * @param secret     clé secrète qui signe les jetons (au moins 32 caractères)
 * @param expiration durée de validité d'un jeton
 */
@ConfigurationProperties("reptrack.jwt")
public record JwtProperties(String secret, Duration expiration) {
}
