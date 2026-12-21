package com.stockpilot.dto;

import java.math.BigDecimal;

public record DashboardSummaryResponse(
        long totalProducts,
        long totalCategories,
        long totalSuppliers,
        long totalStockQuantity,
        BigDecimal totalInventoryValue,
        long lowStockProducts,
        long pendingPurchaseOrders,
        long approvedPurchaseOrders,
        long receivedPurchaseOrders,
        long cancelledPurchaseOrders
) {}
