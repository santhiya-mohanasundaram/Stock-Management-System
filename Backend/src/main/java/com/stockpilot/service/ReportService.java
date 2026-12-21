package com.stockpilot.service;

import com.stockpilot.dto.ProductPurchaseReportRow;
import com.stockpilot.dto.PurchaseOrderResponse;
import com.stockpilot.dto.PurchaseReportResponse;
import com.stockpilot.dto.SupplierPurchaseReportRow;
import com.stockpilot.entity.PurchaseOrder;
import com.stockpilot.entity.PurchaseOrderItem;
import com.stockpilot.entity.PurchaseOrderStatus;
import com.stockpilot.exception.BadRequestException;
import com.stockpilot.repository.PurchaseOrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class ReportService {

    private final PurchaseOrderRepository purchaseOrderRepository;
    private final PurchaseOrderService purchaseOrderService;

    public ReportService(PurchaseOrderRepository purchaseOrderRepository,
                         PurchaseOrderService purchaseOrderService) {
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.purchaseOrderService = purchaseOrderService;
    }

    public PurchaseReportResponse getPurchaseReport(LocalDate startDate, LocalDate endDate) {
        List<PurchaseOrder> orders = loadOrders(startDate, endDate);

        long pending = 0;
        long approved = 0;
        long received = 0;
        long cancelled = 0;
        BigDecimal totalSpend = BigDecimal.ZERO;

        for (PurchaseOrder po : orders) {
            switch (po.getStatus()) {
                case PENDING -> pending++;
                case APPROVED -> approved++;
                case RECEIVED -> received++;
                case CANCELLED -> cancelled++;
            }
            if (po.getStatus() != PurchaseOrderStatus.CANCELLED) {
                totalSpend = totalSpend.add(po.getTotalAmount());
            }
        }

        List<PurchaseOrderResponse> responses = orders.stream()
                .map(purchaseOrderService::toResponse)
                .toList();

        return new PurchaseReportResponse(orders.size(), pending, approved, received, cancelled, totalSpend, responses);
    }

    public List<ProductPurchaseReportRow> getProductReport(LocalDate startDate, LocalDate endDate) {
        List<PurchaseOrder> orders = loadOrders(startDate, endDate);
        Map<Long, ProductAgg> map = new LinkedHashMap<>();

        for (PurchaseOrder po : orders) {
            if (po.getStatus() == PurchaseOrderStatus.CANCELLED) {
                continue;
            }
            for (PurchaseOrderItem item : po.getItems()) {
                Long pid = item.getProduct().getId();
                ProductAgg agg = map.computeIfAbsent(pid,
                        id -> new ProductAgg(id, item.getProduct().getName(), item.getProduct().getSku()));
                agg.orderCount += 1;
                agg.totalQuantity += item.getQuantity();
                agg.totalSpend = agg.totalSpend.add(item.getLineTotal());
            }
        }

        return map.values().stream()
                .map(a -> new ProductPurchaseReportRow(a.productId, a.productName, a.sku, a.orderCount, a.totalQuantity, a.totalSpend))
                .sorted(Comparator.comparing(ProductPurchaseReportRow::totalSpend).reversed())
                .toList();
    }

    public List<SupplierPurchaseReportRow> getSupplierReport(LocalDate startDate, LocalDate endDate) {
        List<PurchaseOrder> orders = loadOrders(startDate, endDate);
        Map<Long, SupplierAgg> map = new LinkedHashMap<>();

        for (PurchaseOrder po : orders) {
            if (po.getStatus() == PurchaseOrderStatus.CANCELLED) {
                continue;
            }
            Long sid = po.getSupplier().getId();
            SupplierAgg agg = map.computeIfAbsent(sid,
                    id -> new SupplierAgg(id, po.getSupplier().getName()));
            agg.totalOrders += 1;
            if (po.getStatus() == PurchaseOrderStatus.RECEIVED) {
                agg.receivedOrders += 1;
            }
            agg.totalSpend = agg.totalSpend.add(po.getTotalAmount());
        }

        return map.values().stream()
                .map(a -> new SupplierPurchaseReportRow(a.supplierId, a.supplierName, a.totalOrders, a.receivedOrders, a.totalSpend))
                .sorted(Comparator.comparing(SupplierPurchaseReportRow::totalSpend).reversed())
                .toList();
    }

    public String exportCsv(String type, LocalDate startDate, LocalDate endDate) {
        String normalized = (type == null || type.isBlank()) ? "orders" : type.trim().toLowerCase();
        StringBuilder sb = new StringBuilder();

        switch (normalized) {
            case "product", "products" -> {
                sb.append("Product ID,Product Name,SKU,Orders,Total Quantity,Total Spend\n");
                for (ProductPurchaseReportRow row : getProductReport(startDate, endDate)) {
                    sb.append(row.productId()).append(',')
                            .append(csvEscape(row.productName())).append(',')
                            .append(csvEscape(row.sku())).append(',')
                            .append(row.orderCount()).append(',')
                            .append(row.totalQuantity()).append(',')
                            .append(row.totalSpend().toPlainString()).append('\n');
                }
            }
            case "supplier", "suppliers" -> {
                sb.append("Supplier ID,Supplier Name,Total Orders,Received Orders,Total Spend\n");
                for (SupplierPurchaseReportRow row : getSupplierReport(startDate, endDate)) {
                    sb.append(row.supplierId()).append(',')
                            .append(csvEscape(row.supplierName())).append(',')
                            .append(row.totalOrders()).append(',')
                            .append(row.receivedOrders()).append(',')
                            .append(row.totalSpend().toPlainString()).append('\n');
                }
            }
            case "orders", "purchases" -> {
                sb.append("PO Number,Supplier Name,Order Date,Expected Delivery Date,Status,Received At,Total Amount\n");
                for (PurchaseOrderResponse po : getPurchaseReport(startDate, endDate).orders()) {
                    sb.append(csvEscape(po.poNumber())).append(',')
                            .append(csvEscape(po.supplierName())).append(',')
                            .append(po.orderDate()).append(',')
                            .append(po.expectedDeliveryDate()).append(',')
                            .append(csvEscape(po.status())).append(',')
                            .append(po.receivedAt() != null ? po.receivedAt() : "").append(',')
                            .append(po.totalAmount().toPlainString()).append('\n');
                }
            }
            default -> throw new BadRequestException("Unsupported export type '" + type + "'. Use 'orders', 'products', or 'suppliers'.");
        }
        return sb.toString();
    }

    private List<PurchaseOrder> loadOrders(LocalDate startDate, LocalDate endDate) {
        if (startDate != null && endDate != null && endDate.isBefore(startDate)) {
            throw new BadRequestException("End date cannot be before start date.");
        }
        return purchaseOrderRepository.findByDateRange(startDate, endDate);
    }

    private String csvEscape(String value) {
        if (value == null) {
            return "";
        }
        if (value.contains(",") || value.contains("\"") || value.contains("\n") || value.contains("\r")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }

    private static final class ProductAgg {
        final Long productId;
        final String productName;
        final String sku;
        long orderCount = 0;
        long totalQuantity = 0;
        BigDecimal totalSpend = BigDecimal.ZERO;

        ProductAgg(Long productId, String productName, String sku) {
            this.productId = productId;
            this.productName = productName;
            this.sku = sku;
        }
    }

    private static final class SupplierAgg {
        final Long supplierId;
        final String supplierName;
        long totalOrders = 0;
        long receivedOrders = 0;
        BigDecimal totalSpend = BigDecimal.ZERO;

        SupplierAgg(Long supplierId, String supplierName) {
            this.supplierId = supplierId;
            this.supplierName = supplierName;
        }
    }
}
