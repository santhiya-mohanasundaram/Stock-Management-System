package com.stockpilot.dto;

import java.math.BigDecimal;

public record ProductPurchaseReportRow(
        Long productId,
        String productName,
        String sku,
        long orderCount,
        long totalQuantity,
        BigDecimal totalSpend
) {}
