package com.stockpilot.dto;

import java.time.Instant;

public record HealthResponse(
        String service,
        String status,
        String databaseStatus,
        Instant timestamp
) {
}