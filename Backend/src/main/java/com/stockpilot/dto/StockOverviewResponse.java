package com.stockpilot.dto;

import java.time.LocalDate;
import java.util.List;

public record StockOverviewResponse(
        List<CategoryStockItem> stockByCategory,
        List<RecentMovementItem> recentMovements
) {
    public record CategoryStockItem(String categoryName, long productCount, long totalQuantity) {}
    public record RecentMovementItem(String kind, Long id, String productName, String reference, int quantity, LocalDate date) {}
}
