package com.ft_transcendence.company_jobs.Controllers;

import com.ft_transcendence.company_jobs.Dtos.ErrorResponse;
import com.ft_transcendence.company_jobs.Exceptions.CompanyStorageException;
import com.ft_transcendence.company_jobs.Exceptions.ForbiddenException;
import com.ft_transcendence.company_jobs.Exceptions.NotFoundException;
import com.ft_transcendence.company_jobs.Exceptions.StorageException;
import jakarta.validation.ConstraintViolationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.ObjectError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingRequestHeaderException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    private ResponseEntity<ErrorResponse> buildError(
            int statusCode,
            String message,
            String errorCode,
            WebRequest request) {
        ErrorResponse errorResponse = ErrorResponse.builder()
                .statusCode(statusCode)
                .message(message)
                .errorCode(errorCode)
                .timestamp(LocalDateTime.now())
                .path(request != null ? request.getDescription(false).replace("uri=", "") : null)
                .build();
        return ResponseEntity.status(statusCode).body(errorResponse);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidationJson(
            MethodArgumentNotValidException ex,
            WebRequest request) {
        String message = ex.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(ObjectError::getDefaultMessage)
                .orElseGet(() -> ex.getBindingResult().getAllErrors().stream()
                        .findFirst()
                        .map(ObjectError::getDefaultMessage)
                        .orElse("Validation failed"));

        return buildError(HttpStatus.BAD_REQUEST.value(), message, "VALIDATION_FAILED", request);
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ErrorResponse> handleConstraintViolation(
            ConstraintViolationException ex,
            WebRequest request) {
        String message = ex.getConstraintViolations().stream()
                .findFirst()
                .map(v -> v.getMessage())
                .orElse("Validation failed");
        return buildError(HttpStatus.BAD_REQUEST.value(), message, "VALIDATION_FAILED", request);
    }

    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFoundException(
            NotFoundException ex,
            WebRequest request) {
        return buildError(HttpStatus.NOT_FOUND.value(), ex.getMessage(), "NOT_FOUND", request);
    }

    @ExceptionHandler({
            IllegalArgumentException.class,
            HttpMessageNotReadableException.class,
            MissingRequestHeaderException.class,
            MissingServletRequestParameterException.class,
            MissingServletRequestPartException.class,
            MethodArgumentTypeMismatchException.class
    })
    public ResponseEntity<ErrorResponse> handleBadRequestException(
            Exception ex,
            WebRequest request) {
        String message = switch (ex) {
            case IllegalArgumentException iae -> iae.getMessage();
            case MissingRequestHeaderException mrhe -> "Missing required header: " + mrhe.getHeaderName();
            case MissingServletRequestParameterException msrpe -> "Missing required parameter: " + msrpe.getParameterName();
            case MissingServletRequestPartException msrpart -> "Missing required part: " + msrpart.getRequestPartName();
            case MethodArgumentTypeMismatchException matme -> "Invalid value for parameter: " + matme.getName();
            default -> "invalid request body";
        };
        return buildError(HttpStatus.BAD_REQUEST.value(), message, "BAD_REQUEST", request);
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ErrorResponse> handleMaxUploadSize(
            MaxUploadSizeExceededException ex,
            WebRequest request) {
        return buildError(413, "Uploaded file exceeds the maximum allowed size", "PAYLOAD_TOO_LARGE", request);
    }

    @ExceptionHandler({CompanyStorageException.class, StorageException.class})
    public ResponseEntity<ErrorResponse> handleStorageException(
            RuntimeException ex,
            WebRequest request) {
        return buildError(HttpStatus.SERVICE_UNAVAILABLE.value(), ex.getMessage(), "STORAGE_UNAVAILABLE", request);
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErrorResponse> handleDataIntegrity(
            DataIntegrityViolationException ex,
            WebRequest request) {
        return buildError(HttpStatus.CONFLICT.value(), "Request conflicts with existing data", "CONFLICT", request);
    }



    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ErrorResponse> handleResponseStatusException(
            ResponseStatusException ex,
            WebRequest request) {
        HttpStatus status = HttpStatus.valueOf(ex.getStatusCode().value());
        return buildError(status.value(), ex.getReason(), status.name(), request);
    }

    @ExceptionHandler(ForbiddenException.class)
    public ResponseEntity<ErrorResponse> handleUnauthorizedException(
            ForbiddenException ex,
            WebRequest request) {
        return buildError(HttpStatus.FORBIDDEN.value(), ex.getMessage(), "FORBIDDEN", request);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGlobalExceptions(
            Exception ex,
            WebRequest request) {
        return buildError(
                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                "an unexpected error occurred",
                "ERROR",
                request
        );
    }
}
