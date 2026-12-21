package com.stockpilot.dto;

import java.math.BigDecimal;

public record LowStockItemResponse(
        Long id,
        String name,
        String sku,
        String categoryName,
        Integer quantity,
        Integer minStockLevel,
        Integer deficit,
        BigDecimal unitPrice,
        String severity
) {}
