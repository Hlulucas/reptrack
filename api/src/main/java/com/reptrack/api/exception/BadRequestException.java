package com.reptrack.api.exception;

import org.springframework.http.HttpStatus;

/** 400 : la requête est bien formée mais ne respecte pas une règle métier. */
public class BadRequestException extends ApiException {

	public BadRequestException(String message) {
		super(HttpStatus.BAD_REQUEST, message);
	}
}
