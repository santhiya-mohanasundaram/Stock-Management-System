package com.stockpilot.dto;

import java.math.BigDecimal;
import java.util.List;

public record PurchaseReportResponse(
        long totalOrders,
        long pendingOrders,
        long approvedOrders,
        long receivedOrders,
        long cancelledOrders,
        BigDecimal totalSpend,
        List<PurchaseOrderResponse> orders
) {}
