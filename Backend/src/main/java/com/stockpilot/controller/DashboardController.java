package com.stockpilot.controller;

import com.stockpilot.dto.DashboardSummaryResponse;
import com.stockpilot.dto.PurchaseAnalyticsResponse;
import com.stockpilot.dto.StockOverviewResponse;
import com.stockpilot.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/summary")
    public ResponseEntity<DashboardSummaryResponse> summary() {
        return ResponseEntity.ok(dashboardService.getSummary());
    }

    @GetMapping("/stock-overview")
    public ResponseEntity<StockOverviewResponse> stockOverview() {
        return ResponseEntity.ok(dashboardService.getStockOverview());
    }

    @GetMapping("/purchase-analytics")
    public ResponseEntity<PurchaseAnalyticsResponse> purchaseAnalytics() {
        return ResponseEntity.ok(dashboardService.getPurchaseAnalytics());
    }
}
