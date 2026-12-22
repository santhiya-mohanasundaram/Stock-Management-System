package com.stockpilot.util;

import org.springframework.stereotype.Component;

@Component
public class LowStockAlertEvaluator {

    public LowStockAlertSeverity evaluate(int quantity, int minStockLevel) {
        if (quantity <= 0) {
            return LowStockAlertSeverity.OUT_OF_STOCK;
        }
        if (minStockLevel <= 0) {
            return LowStockAlertSeverity.HEALTHY;
        }
        if (quantity <= Math.max(1, minStockLevel / 2)) {
            return LowStockAlertSeverity.CRITICAL;
        }
        if (quantity <= minStockLevel) {
            return LowStockAlertSeverity.WARNING;
        }
        return LowStockAlertSeverity.HEALTHY;
    }

    public int calculateReorderDeficit(int quantity, int minStockLevel) {
        return Math.max(0, minStockLevel - Math.max(0, quantity));
    }
}