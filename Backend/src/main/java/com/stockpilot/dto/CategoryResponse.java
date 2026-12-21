package com.stockpilot.dto;

import java.time.LocalDateTime;

public record CategoryResponse(
        Long id,
        String name,
        String description,
        long productCount,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
