package com.stockpilot.controller;

import com.stockpilot.dto.StockInwardRequest;
import com.stockpilot.dto.StockInwardResponse;
import com.stockpilot.service.StockInwardService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stock-inward")
public class StockInwardController {

    private final StockInwardService stockInwardService;

    public StockInwardController(StockInwardService stockInwardService) {
        this.stockInwardService = stockInwardService;
    }

    @GetMapping
    public ResponseEntity<List<StockInwardResponse>> getAll() {
        return ResponseEntity.ok(stockInwardService.findAll());
    }

    @PostMapping
    public ResponseEntity<StockInwardResponse> create(@Valid @RequestBody StockInwardRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(stockInwardService.create(request));
    }
}
