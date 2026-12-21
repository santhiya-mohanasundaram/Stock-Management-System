package com.stockpilot.service;

import com.stockpilot.dto.StockInwardRequest;
import com.stockpilot.dto.StockInwardResponse;
import com.stockpilot.entity.Product;
import com.stockpilot.entity.StockInward;
import com.stockpilot.entity.StockTransaction;
import com.stockpilot.entity.StockTransactionType;
import com.stockpilot.entity.Supplier;
import com.stockpilot.exception.ResourceNotFoundException;
import com.stockpilot.repository.ProductRepository;
import com.stockpilot.repository.StockInwardRepository;
import com.stockpilot.repository.StockTransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class StockInwardService {

    private final StockInwardRepository stockInwardRepository;
    private final ProductRepository productRepository;
    private final SupplierService supplierService;
    private final StockTransactionRepository stockTransactionRepository;

    public StockInwardService(StockInwardRepository stockInwardRepository,
                              ProductRepository productRepository,
                              SupplierService supplierService,
                              StockTransactionRepository stockTransactionRepository) {
        this.stockInwardRepository = stockInwardRepository;
        this.productRepository = productRepository;
        this.supplierService = supplierService;
        this.stockTransactionRepository = stockTransactionRepository;
    }

    @Transactional(readOnly = true)
    public List<StockInwardResponse> findAll() {
        return stockInwardRepository.findAllWithDetails()
                .stream()
                .map(si -> toResponse(si, si.getProduct().getQuantity()))
                .toList();
    }

    @Transactional
    public StockInwardResponse create(StockInwardRequest request) {
        Product product = productRepository.findByIdForUpdate(request.productId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + request.productId()));

        Supplier supplier = request.supplierId() != null ? supplierService.findEntity(request.supplierId()) : null;
        LocalDate entryDate = request.date() != null ? request.date() : LocalDate.now();
        String refNo = request.referenceNo() == null ? null : request.referenceNo().trim();
        String notes = request.notes() == null ? null : request.notes().trim();

        int before = product.getQuantity();
        int after = before + request.quantity();
        product.setQuantity(after);
        productRepository.save(product);

        StockInward inward = new StockInward();
        inward.setProduct(product);
        inward.setSupplier(supplier);
        inward.setQuantity(request.quantity());
        inward.setEntryDate(entryDate);
        inward.setReferenceNo(refNo);
        inward.setNotes(notes);
        StockInward saved = stockInwardRepository.save(inward);

        stockTransactionRepository.save(new StockTransaction(
                product,
                StockTransactionType.INWARD,
                request.quantity(),
                before,
                after,
                refNo,
                notes != null && !notes.isEmpty() ? notes : "Manual stock inward"
        ));

        return toResponse(saved, after);
    }

    private StockInwardResponse toResponse(StockInward si, Integer currentStock) {
        return new StockInwardResponse(
                si.getId(),
                si.getProduct().getId(),
                si.getProduct().getName(),
                si.getProduct().getSku(),
                si.getSupplier() != null ? si.getSupplier().getId() : null,
                si.getSupplier() != null ? si.getSupplier().getName() : null,
                si.getQuantity(),
                si.getEntryDate(),
                si.getReferenceNo(),
                si.getNotes(),
                currentStock,
                si.getCreatedAt()
        );
    }
}
