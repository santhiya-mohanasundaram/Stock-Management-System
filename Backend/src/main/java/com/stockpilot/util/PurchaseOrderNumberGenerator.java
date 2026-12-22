package com.stockpilot.util;

import org.springframework.stereotype.Component;

import java.time.Year;
import java.util.UUID;

@Component
public class PurchaseOrderNumberGenerator {

    private static final String PREFIX = "PO-";

    public String generate() {
        return generate(Year.now().getValue());
    }

    public String generate(int year) {
        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();
        return PREFIX + year + "-" + suffix;
    }
}