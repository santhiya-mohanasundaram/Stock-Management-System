package com.stockpilot.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record StockInwardRequest(
        @NotNull(message = "Product ID is required.")
        Long productId,

        Long supplierId,

        @NotNull(message = "Quantity is required.")
        @Min(value = 1, message = "Quantity must be at least 1.")
        Integer quantity,

        LocalDate date,

        @Size(max = 80, message = "Reference number must not exceed 80 characters.")
        String referenceNo,

        @Size(max = 500, message = "Notes must not exceed 500 characters.")
        String notes
) {}
