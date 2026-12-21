package com.stockpilot.dto;

import java.math.BigDecimal;

public record SupplierPurchaseReportRow(
        Long supplierId,
        String supplierName,
        long totalOrders,
        long receivedOrders,
        BigDecimal totalSpend
) {}
