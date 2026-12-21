package com.stockpilot.service;

import com.stockpilot.dto.DashboardSummaryResponse;
import com.stockpilot.dto.PurchaseAnalyticsResponse;
import com.stockpilot.dto.PurchaseAnalyticsResponse.MonthlyPurchasePoint;
import com.stockpilot.dto.PurchaseAnalyticsResponse.StatusCountPoint;
import com.stockpilot.dto.StockOverviewResponse;
import com.stockpilot.dto.StockOverviewResponse.CategoryStockItem;
import com.stockpilot.dto.StockOverviewResponse.RecentMovementItem;
import com.stockpilot.entity.Category;
import com.stockpilot.entity.Product;
import com.stockpilot.entity.PurchaseOrder;
import com.stockpilot.entity.PurchaseOrderStatus;
import com.stockpilot.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private static final DateTimeFormatter MONTH_FMT = DateTimeFormatter.ofPattern("yyyy-MM");

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final SupplierRepository supplierRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final StockInwardRepository stockInwardRepository;
    private final StockOutwardRepository stockOutwardRepository;

    public DashboardService(ProductRepository productRepository,
                            CategoryRepository categoryRepository,
                            SupplierRepository supplierRepository,
                            PurchaseOrderRepository purchaseOrderRepository,
                            StockInwardRepository stockInwardRepository,
                            StockOutwardRepository stockOutwardRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.supplierRepository = supplierRepository;
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.stockInwardRepository = stockInwardRepository;
        this.stockOutwardRepository = stockOutwardRepository;
    }

    public DashboardSummaryResponse getSummary() {
        List<Product> products = productRepository.findAll();
        long totalStockQuantity = 0;
        long lowStockProducts = 0;
        BigDecimal totalInventoryValue = BigDecimal.ZERO;

        for (Product p : products) {
            totalStockQuantity += p.getQuantity();
            totalInventoryValue = totalInventoryValue.add(
                    p.getUnitPrice().multiply(BigDecimal.valueOf(p.getQuantity()))
            );
            if (p.getQuantity() <= p.getMinStockLevel()) {
                lowStockProducts++;
            }
        }

        return new DashboardSummaryResponse(
                products.size(),
                categoryRepository.count(),
                supplierRepository.count(),
                totalStockQuantity,
                totalInventoryValue,
                lowStockProducts,
                purchaseOrderRepository.countByStatus(PurchaseOrderStatus.PENDING),
                purchaseOrderRepository.countByStatus(PurchaseOrderStatus.APPROVED),
                purchaseOrderRepository.countByStatus(PurchaseOrderStatus.RECEIVED),
                purchaseOrderRepository.countByStatus(PurchaseOrderStatus.CANCELLED)
        );
    }

    public StockOverviewResponse getStockOverview() {
        List<Category> categories = categoryRepository.findAll();
        List<Product> products = productRepository.findAllWithCategory();

        Map<Long, long[]> agg = new LinkedHashMap<>();
        for (Category c : categories) {
            agg.put(c.getId(), new long[]{0L, 0L});
        }
        for (Product p : products) {
            long[] stats = agg.computeIfAbsent(p.getCategory().getId(), k -> new long[]{0L, 0L});
            stats[0] += 1;
            stats[1] += p.getQuantity();
        }

        Map<Long, String> categoryNames = new HashMap<>();
        for (Category c : categories) {
            categoryNames.put(c.getId(), c.getName());
        }

        List<CategoryStockItem> byCategory = agg.entrySet().stream()
                .map(e -> new CategoryStockItem(categoryNames.getOrDefault(e.getKey(), "Unknown"), e.getValue()[0], e.getValue()[1]))
                .sorted(Comparator.comparing(CategoryStockItem::categoryName))
                .toList();

        List<RecentMovementItem> movements = new ArrayList<>();
        stockInwardRepository.findAllWithDetails().forEach(si ->
                movements.add(new RecentMovementItem(
                        "INWARD",
                        si.getId(),
                        si.getProduct().getName(),
                        si.getReferenceNo() != null ? si.getReferenceNo() : "Manual inward",
                        si.getQuantity(),
                        si.getEntryDate()
                ))
        );
        stockOutwardRepository.findAllWithDetails().forEach(so ->
                movements.add(new RecentMovementItem(
                        "OUTWARD",
                        so.getId(),
                        so.getProduct().getName(),
                        so.getReason(),
                        so.getQuantity(),
                        so.getEntryDate()
                ))
        );

        List<RecentMovementItem> latest = movements.stream()
                .sorted(Comparator.comparing(RecentMovementItem::date, Comparator.nullsLast(Comparator.reverseOrder()))
                        .thenComparing(RecentMovementItem::id, Comparator.reverseOrder()))
                .limit(10)
                .toList();

        return new StockOverviewResponse(byCategory, latest);
    }

    public PurchaseAnalyticsResponse getPurchaseAnalytics() {
        List<PurchaseOrder> orders = purchaseOrderRepository.findAllWithDetails();

        Map<String, BigDecimal> spendByMonth = new TreeMap<>();
        Map<String, Long> countByMonth = new TreeMap<>();
        Map<PurchaseOrderStatus, Long> statusCounts = new EnumMap<>(PurchaseOrderStatus.class);

        for (PurchaseOrderStatus status : PurchaseOrderStatus.values()) {
            statusCounts.put(status, 0L);
        }

        for (PurchaseOrder po : orders) {
            statusCounts.merge(po.getStatus(), 1L, Long::sum);
            if (po.getStatus() == PurchaseOrderStatus.CANCELLED || po.getOrderDate() == null) {
                continue;
            }
            String month = po.getOrderDate().format(MONTH_FMT);
            spendByMonth.merge(month, po.getTotalAmount(), BigDecimal::add);
            countByMonth.merge(month, 1L, Long::sum);
        }

        List<MonthlyPurchasePoint> monthlyTrends = spendByMonth.entrySet().stream()
                .map(e -> new MonthlyPurchasePoint(e.getKey(), e.getValue(), countByMonth.getOrDefault(e.getKey(), 0L)))
                .toList();

        List<StatusCountPoint> statusBreakdown = statusCounts.entrySet().stream()
                .map(e -> new StatusCountPoint(e.getKey().name(), e.getValue()))
                .toList();

        return new PurchaseAnalyticsResponse(monthlyTrends, statusBreakdown);
    }
}
