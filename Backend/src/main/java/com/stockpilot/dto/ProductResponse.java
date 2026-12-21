package com.stockpilot.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ProductResponse(
        Long id,
        String name,
        String sku,
        Long categoryId,
        String categoryName,
        String description,
        Integer quantity,
        BigDecimal unitPrice,
        Integer minStockLevel,
        String stockStatus,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
