package com.stockpilot.dto;

import com.stockpilot.entity.PurchaseOrderStatus;
import jakarta.validation.constraints.NotNull;

public record PurchaseOrderStatusRequest(
        @NotNull(message = "Status is required.")
        PurchaseOrderStatus status
) {}
