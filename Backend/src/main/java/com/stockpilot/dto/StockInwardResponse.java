package com.stockpilot.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record StockInwardResponse(
        Long id,
        Long productId,
        String productName,
        String productSku,
        Long supplierId,
        String supplierName,
        Integer quantity,
        LocalDate date,
        String referenceNo,
        String notes,
        Integer updatedProductStock,
        LocalDateTime createdAt
) {}
