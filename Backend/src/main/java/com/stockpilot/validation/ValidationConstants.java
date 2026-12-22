package com.stockpilot.validation;

/**
 * Reusable validation patterns and error messages for StockPilot API requests.
 */
public final class ValidationConstants {

    public static final String SKU_PATTERN = "^[A-Z0-9-]{3,50}$";
    public static final String PHONE_PATTERN = "^[0-9+\\-()\\s]{7,20}$";
    public static final String NON_EMPTY_MESSAGE = "Field must not be blank";
    public static final String POSITIVE_QUANTITY_MESSAGE = "Quantity must be greater than zero";
    public static final String NON_NEGATIVE_PRICE_MESSAGE = "Price must be zero or positive";
    public static final String INVALID_SKU_MESSAGE = "SKU must be 3-50 uppercase letters, numbers, or hyphens";
    public static final String INVALID_PHONE_MESSAGE = "Phone number format is invalid";

    private ValidationConstants() {
    }
}
