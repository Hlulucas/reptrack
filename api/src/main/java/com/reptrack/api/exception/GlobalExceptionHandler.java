package com.reptrack.api.exception;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Transforme les exceptions lancées par les contrôleurs et les services en réponses JSON claires.
 * Format utilisé : ProblemDetail (norme RFC 9457), par exemple :
 * { "status": 404, "title": "Not Found", "detail": "Séance introuvable", "instance": "/api/workouts/42" }
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

	/** Nos erreurs métier : le code HTTP est porté par l'exception. */
	@ExceptionHandler(ApiException.class)
	public ProblemDetail handleApiException(ApiException exception) {
		return ProblemDetail.forStatusAndDetail(exception.getStatus(), exception.getMessage());
	}

	/** Échec de la validation d'un DTO annoté @Valid : on renvoie le message de chaque champ en erreur. */
	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ProblemDetail handleValidation(MethodArgumentNotValidException exception) {
		Map<String, String> errors = new LinkedHashMap<>();
		for (FieldError fieldError : exception.getBindingResult().getFieldErrors()) {
			errors.putIfAbsent(fieldError.getField(), fieldError.getDefaultMessage());
		}
		ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Certains champs sont invalides");
		problem.setProperty("errors", errors);
		return problem;
	}
}
