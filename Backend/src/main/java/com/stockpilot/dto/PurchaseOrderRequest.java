package com.stockpilot.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;

public record PurchaseOrderRequest(
        @NotNull(message = "Supplier ID is required.")
        Long supplierId,

        @NotNull(message = "Order date is required.")
        LocalDate orderDate,

        @NotNull(message = "Expected delivery date is required.")
        LocalDate expectedDeliveryDate,

        @NotEmpty(message = "At least one line item is required.")
        List<@Valid PurchaseOrderItemRequest> items
) {}
