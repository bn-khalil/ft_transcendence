package com.ft_transcendence.company_jobs.Exceptions;

public class CompanyStorageException extends RuntimeException {
    public CompanyStorageException(Throwable cause) {
        super("Company image storage is unavailable", cause);
    }
}
