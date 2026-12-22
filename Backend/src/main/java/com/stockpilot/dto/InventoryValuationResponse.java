package com.stockpilot.dto;

import java.math.BigDecimal;

public record InventoryValuationResponse(
        long totalSkus,
        long totalUnits,
        BigDecimal totalValuation,
        long lowStockCount,
        long outOfStockCount
) {
}