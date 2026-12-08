package com.reptrack.api.config;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.oauth2.server.resource.web.BearerTokenAuthenticationEntryPoint;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import tools.jackson.databind.json.JsonMapper;

/**
 * Réponse envoyée quand une route protégée est appelée sans jeton valide.
 *
 * Cette erreur se produit dans les filtres de sécurité, AVANT d'atteindre un contrôleur :
 * GlobalExceptionHandler ne la voit donc pas. Sans cette classe, le 401 aurait un corps vide.
 * On renvoie le même format JSON que les autres erreurs (ProblemDetail).
 */
@Component
public class JsonAuthenticationEntryPoint implements AuthenticationEntryPoint {

	/** Comportement standard : code 401 et en-tête "WWW-Authenticate: Bearer ...". */
	private final AuthenticationEntryPoint bearerEntryPoint = new BearerTokenAuthenticationEntryPoint();

	private final JsonMapper jsonMapper;

	public JsonAuthenticationEntryPoint(JsonMapper jsonMapper) {
		this.jsonMapper = jsonMapper;
	}

	@Override
	public void commence(HttpServletRequest request, HttpServletResponse response,
			AuthenticationException exception) throws IOException, ServletException {
		bearerEntryPoint.commence(request, response, exception);

		String detail = request.getHeader(HttpHeaders.AUTHORIZATION) == null
				? "Authentification requise : jeton manquant"
				: "Jeton invalide ou expiré";
		Map<String, Object> body = new LinkedHashMap<>();
		body.put("status", HttpServletResponse.SC_UNAUTHORIZED);
		body.put("title", "Unauthorized");
		body.put("detail", detail);
		body.put("instance", request.getRequestURI());

		response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
		response.setCharacterEncoding(StandardCharsets.UTF_8.name());
		jsonMapper.writeValue(response.getOutputStream(), body);
	}
}
