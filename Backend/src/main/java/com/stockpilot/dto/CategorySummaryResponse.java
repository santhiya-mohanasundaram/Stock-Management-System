package com.stockpilot.dto;

public record CategorySummaryResponse(
        Long id,
        String name,
        long productCount
) {
}