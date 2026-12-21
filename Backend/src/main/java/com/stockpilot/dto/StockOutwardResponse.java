package com.stockpilot.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record StockOutwardResponse(
        Long id,
        Long productId,
        String productName,
        String productSku,
        Integer quantity,
        String reason,
        LocalDate date,
        String referenceNo,
        Integer updatedProductStock,
        LocalDateTime createdAt
) {}
