package com.stockpilot.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record StockOutwardRequest(
        @NotNull(message = "Product ID is required.")
        Long productId,

        @NotNull(message = "Quantity is required.")
        @Min(value = 1, message = "Quantity must be at least 1.")
        Integer quantity,

        @NotBlank(message = "Reason is required.")
        @Size(max = 255, message = "Reason must not exceed 255 characters.")
        String reason,

        LocalDate date,

        @Size(max = 80, message = "Reference number must not exceed 80 characters.")
        String referenceNo
) {}
