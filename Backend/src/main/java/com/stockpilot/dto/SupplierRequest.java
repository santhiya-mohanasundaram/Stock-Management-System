package com.stockpilot.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SupplierRequest(
        @NotBlank(message = "Supplier name is required.")
        @Size(max = 150, message = "Supplier name must not exceed 150 characters.")
        String name,

        @Size(max = 120, message = "Contact person must not exceed 120 characters.")
        String contactPerson,

        @Size(max = 40, message = "Phone must not exceed 40 characters.")
        String phone,

        @Email(message = "Enter a valid email address.")
        @Size(max = 150, message = "Email must not exceed 150 characters.")
        String email,

        @Size(max = 500, message = "Address must not exceed 500 characters.")
        String address
) {}
