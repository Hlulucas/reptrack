package com.reptrack.api.exception;

import org.springframework.http.HttpStatus;

/** 409 : conflit avec l'état actuel, par exemple un email déjà utilisé. */
public class ConflictException extends ApiException {

	public ConflictException(String message) {
		super(HttpStatus.CONFLICT, message);
	}
}
