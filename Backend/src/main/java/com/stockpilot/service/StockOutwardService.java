package com.stockpilot.service;

import com.stockpilot.dto.StockOutwardRequest;
import com.stockpilot.dto.StockOutwardResponse;
import com.stockpilot.entity.Product;
import com.stockpilot.entity.StockOutward;
import com.stockpilot.entity.StockTransaction;
import com.stockpilot.entity.StockTransactionType;
import com.stockpilot.exception.InsufficientStockException;
import com.stockpilot.exception.ResourceNotFoundException;
import com.stockpilot.repository.ProductRepository;
import com.stockpilot.repository.StockOutwardRepository;
import com.stockpilot.repository.StockTransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class StockOutwardService {

    private final StockOutwardRepository stockOutwardRepository;
    private final ProductRepository productRepository;
    private final StockTransactionRepository stockTransactionRepository;

    public StockOutwardService(StockOutwardRepository stockOutwardRepository,
                               ProductRepository productRepository,
                               StockTransactionRepository stockTransactionRepository) {
        this.stockOutwardRepository = stockOutwardRepository;
        this.productRepository = productRepository;
        this.stockTransactionRepository = stockTransactionRepository;
    }

    @Transactional(readOnly = true)
    public List<StockOutwardResponse> findAll() {
        return stockOutwardRepository.findAllWithDetails()
                .stream()
                .map(so -> toResponse(so, so.getProduct().getQuantity()))
                .toList();
    }

    /**
     * Decreases stock transactionally and strictly prevents negative stock.
     */
    @Transactional
    public StockOutwardResponse create(StockOutwardRequest request) {
        Product product = productRepository.findByIdForUpdate(request.productId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + request.productId()));

        int before = product.getQuantity();
        if (request.quantity() > before) {
            throw new InsufficientStockException(
                    "Insufficient stock for '" + product.getName() + "'. Available: " + before
                            + ", requested: " + request.quantity() + "."
            );
        }

        int after = before - request.quantity();
        product.setQuantity(after);
        productRepository.save(product);

        LocalDate entryDate = request.date() != null ? request.date() : LocalDate.now();
        String reason = request.reason().trim();
        String refNo = request.referenceNo() == null ? null : request.referenceNo().trim();

        StockOutward outward = new StockOutward();
        outward.setProduct(product);
        outward.setQuantity(request.quantity());
        outward.setReason(reason);
        outward.setEntryDate(entryDate);
        outward.setReferenceNo(refNo);
        StockOutward saved = stockOutwardRepository.save(outward);

        stockTransactionRepository.save(new StockTransaction(
                product,
                StockTransactionType.OUTWARD,
                -request.quantity(),
                before,
                after,
                refNo,
                reason
        ));

        return toResponse(saved, after);
    }

    private StockOutwardResponse toResponse(StockOutward so, Integer currentStock) {
        return new StockOutwardResponse(
                so.getId(),
                so.getProduct().getId(),
                so.getProduct().getName(),
                so.getProduct().getSku(),
                so.getQuantity(),
                so.getReason(),
                so.getEntryDate(),
                so.getReferenceNo(),
                currentStock,
                so.getCreatedAt()
        );
    }
}
