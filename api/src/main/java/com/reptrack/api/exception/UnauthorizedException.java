package com.reptrack.api.exception;

import org.springframework.http.HttpStatus;

/** 401 : identifiants incorrects. */
public class UnauthorizedException extends ApiException {

	public UnauthorizedException(String message) {
		super(HttpStatus.UNAUTHORIZED, message);
	}
}
