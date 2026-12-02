package com.ft_transcendence.company_jobs.Controllers;

import com.ft_transcendence.company_jobs.Dtos.ErrorResponse;
import com.ft_transcendence.company_jobs.Exceptions.NotFoundException;
import com.ft_transcendence.company_jobs.Exceptions.CompanyStorageException;
import com.ft_transcendence.company_jobs.Exceptions.ForbiddenException;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

@RestControllerAdvice
public class GlobalExceptionHandler {


    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidationJson(
            MethodArgumentNotValidException ex,
            WebRequest request){

        FieldError firstError = ex.getBindingResult().getFieldErrors().get(0);

        ErrorResponse errorResponse = ErrorResponse.builder()
                .statusCode(HttpStatus.BAD_REQUEST.value())
                .message(firstError.getDefaultMessage())
                .errorCode("VALIDATION_FAILED")
                .timestamp(LocalDateTime.now())
                .path(request.getDescription(false).replace("uri=", ""))
                .build();
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse);
    }

    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFoundException(
            NotFoundException ex,
            WebRequest request){
        ErrorResponse errorResponse = ErrorResponse.builder()
                .statusCode(HttpStatus.NOT_FOUND.value())
                .message(ex.getMessage())
                .errorCode("NOT_FOUND")
                .timestamp(LocalDateTime.now())
                .path(request.getDescription(false).replace("uri=", ""))
                .build();
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
    }

    @ExceptionHandler({IllegalArgumentException.class, HttpMessageNotReadableException.class})
    public ResponseEntity<ErrorResponse> handleBadRequestException(
            Exception ex,
            WebRequest request) {
        ErrorResponse errorResponse = ErrorResponse.builder()
                .statusCode(HttpStatus.BAD_REQUEST.value())
                .message(ex instanceof IllegalArgumentException ? ex.getMessage() : "invalid request body")
                .errorCode("BAD_REQUEST")
                .timestamp(LocalDateTime.now())
                .path(request.getDescription(false).replace("uri=", ""))
                .build();
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse);
    }

    @ExceptionHandler(CompanyStorageException.class)
    public ResponseEntity<ErrorResponse> handleCompanyStorage(CompanyStorageException ex) {
        org.slf4j.LoggerFactory.getLogger(GlobalExceptionHandler.class)
                .error("Company image storage request failed", ex);
        ErrorResponse response = ErrorResponse.builder()
                .statusCode(503).message(ex.getMessage()).errorCode("STORAGE_UNAVAILABLE")
                .timestamp(LocalDateTime.now()).build();
        return ResponseEntity.status(503).body(response);
    }


    @ExceptionHandler(ResponseStatusException.class)
	public ResponseEntity<ErrorResponse> handleResponseStatusException(
			ResponseStatusException ex,
			WebRequest request){
	HttpStatus status = HttpStatus.valueOf(ex.getStatusCode().value());
	ErrorResponse errorResponse = ErrorResponse.builder()
			.statusCode(status.value())
			.message(ex.getReason())
			.errorCode(status.name())
			.timestamp(LocalDateTime.now())
			.path(request.getDescription(false).replace("uri=", ""))
			.build();
	return ResponseEntity.status(status).body(errorResponse);
	}

        @ExceptionHandler(ForbiddenException.class)
        public ResponseEntity<ErrorResponse> handleUnauthorizedException(
                ForbiddenException ex,
                WebRequest request) {
                ErrorResponse errorResponse = ErrorResponse.builder()
                        .statusCode(HttpStatus.FORBIDDEN.value())
                        .message(ex.getMessage())
                        .errorCode("FORBIDDEN")
                        .timestamp(LocalDateTime.now())
                        .path(request.getDescription(false).replace("uri=", ""))
                        .build();
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(errorResponse);
        }



    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGlobalExceptions(
            Exception ex,
            WebRequest request){
                
            ErrorResponse errorResponse = ErrorResponse.builder()
                .statusCode(HttpStatus.INTERNAL_SERVER_ERROR.value())
                .message("an unexpected error occurred")
                .errorCode("ERROR")
                .timestamp(LocalDateTime.now())
                .path(request.getDescription(false).replace("uri=", ""))
                .build();
                ex.printStackTrace();
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
    }
}
