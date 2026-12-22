package com.stockpilot.dto;

public record SupplierSummaryResponse(
        Long id,
        String name,
        String email,
        String phone,
        long totalOrders
) {
}