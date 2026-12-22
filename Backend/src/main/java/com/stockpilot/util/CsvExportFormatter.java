package com.stockpilot.util;

import java.util.List;
import java.util.stream.Collectors;

public final class CsvExportFormatter {

    private CsvExportFormatter() {
    }

    public static String escape(String value) {
        if (value == null) {
            return "";
        }
        String sanitized = neutralizeFormula(value);
        if (sanitized.contains(",") || sanitized.contains("\"")
                || sanitized.contains("\n") || sanitized.contains("\r")) {
            return "\"" + sanitized.replace("\"", "\"\"") + "\"";
        }
        return sanitized;
    }

    public static String formatRow(List<?> fields) {
        return fields.stream()
                .map(field -> field == null ? "" : escape(String.valueOf(field)))
                .collect(Collectors.joining(",")) + "\n";
    }

    private static String neutralizeFormula(String value) {
        if (value.isEmpty()) {
            return value;
        }
        char first = value.charAt(0);
        if (first == '=' || first == '+' || first == '-' || first == '@') {
            return "'" + value;
        }
        return value;
    }
}