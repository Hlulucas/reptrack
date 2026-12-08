package com.reptrack.api.exception;

import org.springframework.http.HttpStatus;

/** 404 : la ressource n'existe pas (ou n'appartient pas à l'utilisateur connecté). */
public class NotFoundException extends ApiException {

	public NotFoundException(String message) {
		super(HttpStatus.NOT_FOUND, message);
	}
}
