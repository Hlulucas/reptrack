package com.reptrack.api.exception;

import java.util.LinkedHashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.TypeMismatchException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;
import org.springframework.web.servlet.resource.NoResourceFoundException;

/**
 * Transforme toutes les erreurs en réponses JSON claires, au format ProblemDetail (norme RFC 9457) :
 * { "status": 404, "title": "Not Found", "detail": "Séance introuvable", "instance": "/api/workouts/42" }
 *
 * La classe parente ResponseEntityExceptionHandler gère déjà les erreurs standard de Spring MVC
 * (route inconnue 404, méthode non autorisée 405, type de contenu refusé 415...).
 * On ajoute nos erreurs métier, et on personnalise les messages les plus fréquents.
 *
 * Les erreurs d'authentification (401) sont gérées à part : voir JsonAuthenticationEntryPoint.
 */
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

	private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

	/** Nos erreurs métier : le code HTTP est porté par l'exception (404, 400, 409, 401). */
	@ExceptionHandler(ApiException.class)
	public ProblemDetail handleApiException(ApiException exception) {
		return ProblemDetail.forStatusAndDetail(exception.getStatus(), exception.getMessage());
	}

	/**
	 * Une contrainte de la base n'est pas respectée. Cas rare : deux inscriptions simultanées
	 * avec le même email passent toutes les deux la vérification, et la contrainte "unique" bloque la seconde.
	 */
	@ExceptionHandler(DataIntegrityViolationException.class)
	public ProblemDetail handleDataIntegrity(DataIntegrityViolationException exception) {
		log.warn("Contrainte de la base non respectée : {}", exception.getMostSpecificCause().getMessage());
		return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,
				"Ces données entrent en conflit avec des données existantes");
	}

	/**
	 * Toute autre erreur : un bug. On la note dans les journaux avec tout son détail,
	 * mais le client ne reçoit qu'un message générique (jamais la trace de la pile : elle révélerait le code).
	 */
	@ExceptionHandler(Exception.class)
	public ProblemDetail handleUnexpected(Exception exception) {
		log.error("Erreur inattendue", exception);
		return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR,
				"Une erreur inattendue s'est produite");
	}

	/** Échec de la validation d'un DTO annoté @Valid : on renvoie le message de chaque champ en erreur. */
	@Override
	protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException exception,
			HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		Map<String, String> errors = new LinkedHashMap<>();
		for (FieldError fieldError : exception.getBindingResult().getFieldErrors()) {
			errors.putIfAbsent(fieldError.getField(), fieldError.getDefaultMessage());
		}
		ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Certains champs sont invalides");
		problem.setProperty("errors", errors);
		return ResponseEntity.badRequest().body(problem);
	}

	/** Corps de requête impossible à lire : JSON mal formé, ou valeur du mauvais type (ex. date invalide). */
	@Override
	protected ResponseEntity<Object> handleHttpMessageNotReadable(HttpMessageNotReadableException exception,
			HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST,
				"Corps de la requête illisible : vérifier le JSON et le format des valeurs (date : AAAA-MM-JJ)");
		return ResponseEntity.badRequest().body(problem);
	}

	/** Aucune route ne correspond à l'URL demandée. */
	@Override
	protected ResponseEntity<Object> handleNoResourceFoundException(NoResourceFoundException exception,
			HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND,
				"Route introuvable : " + exception.getHttpMethod() + " /" + exception.getResourcePath());
		return ResponseEntity.status(HttpStatus.NOT_FOUND).body(problem);
	}

	/** Paramètre d'URL du mauvais type, par exemple /api/workouts/abc au lieu d'un nombre. */
	@Override
	protected ResponseEntity<Object> handleTypeMismatch(TypeMismatchException exception,
			HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST,
				"Valeur invalide pour « " + exception.getPropertyName() + " » : " + exception.getValue());
		return ResponseEntity.badRequest().body(problem);
	}
}
