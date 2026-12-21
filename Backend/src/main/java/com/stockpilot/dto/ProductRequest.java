package com.stockpilot.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record ProductRequest(
        @NotBlank(message = "Product name is required.")
        @Size(max = 180, message = "Product name must not exceed 180 characters.")
        String name,

        @NotBlank(message = "SKU is required.")
        @Size(max = 60, message = "SKU must not exceed 60 characters.")
        String sku,

        @NotNull(message = "Category ID is required.")
        Long categoryId,

        @Size(max = 1000, message = "Description must not exceed 1000 characters.")
        String description,

        @NotNull(message = "Quantity is required.")
        @Min(value = 0, message = "Quantity cannot be negative.")
        Integer quantity,

        @NotNull(message = "Unit price is required.")
        @DecimalMin(value = "0.01", message = "Unit price must be greater than zero.")
        BigDecimal unitPrice,

        @NotNull(message = "Minimum stock level is required.")
        @Min(value = 0, message = "Minimum stock level cannot be negative.")
        Integer minStockLevel
) {}
