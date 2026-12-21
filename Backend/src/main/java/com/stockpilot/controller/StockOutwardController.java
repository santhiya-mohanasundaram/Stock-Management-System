package com.stockpilot.controller;

import com.stockpilot.dto.LowStockItemResponse;
import com.stockpilot.dto.StockOutwardRequest;
import com.stockpilot.dto.StockOutwardResponse;
import com.stockpilot.service.ProductService;
import com.stockpilot.service.StockOutwardService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class StockOutwardController {

    private final StockOutwardService stockOutwardService;
    private final ProductService productService;

    public StockOutwardController(StockOutwardService stockOutwardService, ProductService productService) {
        this.stockOutwardService = stockOutwardService;
        this.productService = productService;
    }

    @GetMapping("/stock-outward")
    public ResponseEntity<List<StockOutwardResponse>> getAll() {
        return ResponseEntity.ok(stockOutwardService.findAll());
    }

    @PostMapping("/stock-outward")
    public ResponseEntity<StockOutwardResponse> create(@Valid @RequestBody StockOutwardRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(stockOutwardService.create(request));
    }

    @GetMapping("/stock/low-stock")
    public ResponseEntity<List<LowStockItemResponse>> getLowStock() {
        return ResponseEntity.ok(productService.findLowStockItems());
    }
}
