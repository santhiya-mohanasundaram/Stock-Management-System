package com.stockpilot.service;

import com.stockpilot.dto.PurchaseOrderItemRequest;
import com.stockpilot.dto.PurchaseOrderItemResponse;
import com.stockpilot.dto.PurchaseOrderRequest;
import com.stockpilot.dto.PurchaseOrderResponse;
import com.stockpilot.entity.*;
import com.stockpilot.exception.BadRequestException;
import com.stockpilot.exception.ConflictException;
import com.stockpilot.exception.ResourceNotFoundException;
import com.stockpilot.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Year;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class PurchaseOrderService {

    private final PurchaseOrderRepository purchaseOrderRepository;
    private final SupplierService supplierService;
    private final ProductRepository productRepository;
    private final StockInwardRepository stockInwardRepository;
    private final StockTransactionRepository stockTransactionRepository;

    public PurchaseOrderService(PurchaseOrderRepository purchaseOrderRepository,
                                SupplierService supplierService,
                                ProductRepository productRepository,
                                StockInwardRepository stockInwardRepository,
                                StockTransactionRepository stockTransactionRepository) {
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.supplierService = supplierService;
        this.productRepository = productRepository;
        this.stockInwardRepository = stockInwardRepository;
        this.stockTransactionRepository = stockTransactionRepository;
    }

    @Transactional(readOnly = true)
    public List<PurchaseOrderResponse> findAll() {
        return purchaseOrderRepository.findAllWithDetails()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PurchaseOrderResponse findById(Long id) {
        PurchaseOrder po = purchaseOrderRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found with id: " + id));
        return toResponse(po);
    }

    /**
     * Creating a purchase order does NOT increase product stock.
     */
    @Transactional
    public PurchaseOrderResponse create(PurchaseOrderRequest request) {
        validateDates(request.orderDate(), request.expectedDeliveryDate());
        Supplier supplier = supplierService.findEntity(request.supplierId());

        PurchaseOrder po = new PurchaseOrder();
        po.setPoNumber(generatePoNumber());
        po.setSupplier(supplier);
        po.setOrderDate(request.orderDate());
        po.setExpectedDeliveryDate(request.expectedDeliveryDate());
        po.setStatus(PurchaseOrderStatus.PENDING);
        po.replaceItems(buildItems(request.items()));

        PurchaseOrder saved = purchaseOrderRepository.save(po);
        return toResponse(saved);
    }

    @Transactional
    public PurchaseOrderResponse update(Long id, PurchaseOrderRequest request) {
        validateDates(request.orderDate(), request.expectedDeliveryDate());
        PurchaseOrder po = purchaseOrderRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found with id: " + id));

        if (po.getStatus() == PurchaseOrderStatus.RECEIVED || po.getStatus() == PurchaseOrderStatus.CANCELLED) {
            throw new ConflictException("Cannot edit a purchase order that is already " + po.getStatus() + ".");
        }

        Supplier supplier = supplierService.findEntity(request.supplierId());
        po.setSupplier(supplier);
        po.setOrderDate(request.orderDate());
        po.setExpectedDeliveryDate(request.expectedDeliveryDate());
        po.replaceItems(buildItems(request.items()));

        return toResponse(purchaseOrderRepository.save(po));
    }

    @Transactional
    public PurchaseOrderResponse updateStatus(Long id, PurchaseOrderStatus newStatus) {
        if (newStatus == PurchaseOrderStatus.RECEIVED) {
            throw new BadRequestException("Use POST /api/purchase-orders/{id}/receive to mark an order as RECEIVED and update stock.");
        }

        PurchaseOrder po = purchaseOrderRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found with id: " + id));

        if (po.getStatus() == PurchaseOrderStatus.RECEIVED) {
            throw new ConflictException("Purchase order " + po.getPoNumber() + " has already been received and cannot change status.");
        }
        if (po.getStatus() == PurchaseOrderStatus.CANCELLED) {
            throw new ConflictException("Purchase order " + po.getPoNumber() + " is cancelled and cannot change status.");
        }

        po.setStatus(newStatus);
        return toResponse(purchaseOrderRepository.save(po));
    }

    /**
     * Receiving a purchase order increases product stock EXACTLY ONCE.
     * Protected by pessimistic locking and status/receivedAt checks inside a transaction.
     */
    @Transactional
    public PurchaseOrderResponse receive(Long id) {
        PurchaseOrder po = purchaseOrderRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found with id: " + id));

        if (po.getStatus() == PurchaseOrderStatus.RECEIVED || po.getReceivedAt() != null) {
            throw new ConflictException("Purchase order " + po.getPoNumber() + " has already been received. Stock was not updated.");
        }
        if (po.getStatus() == PurchaseOrderStatus.CANCELLED) {
            throw new ConflictException("Cannot receive a cancelled purchase order (" + po.getPoNumber() + ").");
        }

        LocalDate receiveDate = LocalDate.now();
        for (PurchaseOrderItem item : po.getItems()) {
            Product product = productRepository.findByIdForUpdate(item.getProduct().getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + item.getProduct().getId()));

            int before = product.getQuantity();
            int after = before + item.getQuantity();
            product.setQuantity(after);
            productRepository.save(product);

            StockInward inward = new StockInward();
            inward.setProduct(product);
            inward.setSupplier(po.getSupplier());
            inward.setQuantity(item.getQuantity());
            inward.setEntryDate(receiveDate);
            inward.setReferenceNo(po.getPoNumber());
            inward.setNotes("Auto-generated from receiving " + po.getPoNumber());
            stockInwardRepository.save(inward);

            StockTransaction tx = new StockTransaction(
                    product,
                    StockTransactionType.PO_RECEIVE,
                    item.getQuantity(),
                    before,
                    after,
                    po.getPoNumber(),
                    "Received via purchase order " + po.getPoNumber()
            );
            stockTransactionRepository.save(tx);
        }

        po.setStatus(PurchaseOrderStatus.RECEIVED);
        po.setReceivedAt(receiveDate);
        return toResponse(purchaseOrderRepository.save(po));
    }

    public PurchaseOrderResponse toResponse(PurchaseOrder po) {
        List<PurchaseOrderItemResponse> itemResponses = po.getItems().stream()
                .map(i -> new PurchaseOrderItemResponse(
                        i.getId(),
                        i.getProduct().getId(),
                        i.getProduct().getName(),
                        i.getProduct().getSku(),
                        i.getQuantity(),
                        i.getUnitPrice(),
                        i.getLineTotal()
                ))
                .toList();

        return new PurchaseOrderResponse(
                po.getId(),
                po.getPoNumber(),
                po.getSupplier().getId(),
                po.getSupplier().getName(),
                po.getOrderDate(),
                po.getExpectedDeliveryDate(),
                po.getStatus().name(),
                po.getReceivedAt(),
                po.getTotalAmount(),
                itemResponses,
                po.getCreatedAt(),
                po.getUpdatedAt()
        );
    }

    private List<PurchaseOrderItem> buildItems(List<PurchaseOrderItemRequest> requests) {
        List<PurchaseOrderItem> items = new ArrayList<>(requests.size());
        for (PurchaseOrderItemRequest req : requests) {
            Product product = productRepository.findById(req.productId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + req.productId()));
            items.add(new PurchaseOrderItem(product, req.quantity(), req.unitPrice()));
        }
        return items;
    }

    private void validateDates(LocalDate orderDate, LocalDate expectedDeliveryDate) {
        if (expectedDeliveryDate.isBefore(orderDate)) {
            throw new BadRequestException("Expected delivery date cannot be before order date.");
        }
    }

    private String generatePoNumber() {
        int year = Year.now().getValue();
        String suffix = UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        String candidate = "PO-" + year + "-" + suffix;
        while (purchaseOrderRepository.existsByPoNumberIgnoreCase(candidate)) {
            suffix = UUID.randomUUID().toString().substring(0, 6).toUpperCase();
            candidate = "PO-" + year + "-" + suffix;
        }
        return candidate;
    }
}
