package com.stockpilot.validation;

import com.stockpilot.exception.BadRequestException;
import com.stockpilot.exception.InsufficientStockException;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class StockMovementValidator {

    public void validateQuantity(int quantity) {
        if (quantity <= 0) {
            throw new BadRequestException(ValidationConstants.POSITIVE_QUANTITY_MESSAGE);
        }
    }

    public void validateEntryDateNotInFuture(LocalDate entryDate) {
        if (entryDate != null && entryDate.isAfter(LocalDate.now())) {
            throw new BadRequestException("Stock movement date cannot be in the future.");
        }
    }

    public void validateSufficientStock(String productName, int available, int requested) {
        if (requested > available) {
            throw new InsufficientStockException(
                    "Insufficient stock for '" + productName + "'. Available: " + available + ", requested: " + requested + "."
            );
        }
    }
}