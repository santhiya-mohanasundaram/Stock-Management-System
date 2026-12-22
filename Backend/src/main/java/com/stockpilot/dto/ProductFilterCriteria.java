package com.stockpilot.dto;

import java.math.BigDecimal;

public record ProductFilterCriteria(
        String keyword,
        Long categoryId,
        BigDecimal minPrice,
        BigDecimal maxPrice,
        Boolean lowStockOnly
) {
    public boolean hasPriceRange() {
        return minPrice != null || maxPrice != null;
    }
}