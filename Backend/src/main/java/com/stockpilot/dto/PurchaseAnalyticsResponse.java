package com.stockpilot.dto;

import java.math.BigDecimal;
import java.util.List;

public record PurchaseAnalyticsResponse(
        List<MonthlyPurchasePoint> monthlyTrends,
        List<StatusCountPoint> statusBreakdown
) {
    public record MonthlyPurchasePoint(String month, BigDecimal totalSpend, long orderCount) {}
    public record StatusCountPoint(String status, long count) {}
}
