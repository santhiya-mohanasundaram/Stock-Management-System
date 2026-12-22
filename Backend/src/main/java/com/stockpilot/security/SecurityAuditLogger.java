package com.stockpilot.security;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Component
public class SecurityAuditLogger {

    private static final Logger log = LoggerFactory.getLogger(SecurityAuditLogger.class);

    public void logAuthenticationSuccess(String username) {
        log.info("Authentication succeeded for user={}", username);
    }

    public void logAuthenticationFailure(String username, String reason) {
        log.warn("Authentication failed for user={}, reason={}", username, reason);
    }

    public void logAccessDenied(String username, String path) {
        log.warn("Access denied for user={} on path={}", username, path);
    }
}