package com.stockpilot.dto;

public record StockMovementSummaryResponse(
        Long productId,
        String productName,
        String sku,
        long totalInward,
        long totalOutward,
        long netChange
) {
}