package com.stockpilot.config;

import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.SQLException;
import java.util.Map;

@Component
public class DatabaseHealthIndicator {

    private final DataSource dataSource;

    public DatabaseHealthIndicator(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    public Map<String, String> inspectConnection() {
        try (Connection connection = dataSource.getConnection()) {
            DatabaseMetaData metaData = connection.getMetaData();
            return Map.of(
                    "status", "UP",
                    "databaseProduct", metaData.getDatabaseProductName(),
                    "databaseVersion", metaData.getDatabaseProductVersion()
            );
        } catch (SQLException ex) {
            return Map.of(
                    "status", "DOWN",
                    "error", ex.getSQLState() != null ? ex.getSQLState() : "CONNECTION_FAILED"
            );
        }
    }
}