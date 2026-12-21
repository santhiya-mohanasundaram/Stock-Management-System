package com.stockpilot.service;

import com.stockpilot.dto.LowStockItemResponse;
import com.stockpilot.dto.ProductRequest;
import com.stockpilot.dto.ProductResponse;
import com.stockpilot.entity.Category;
import com.stockpilot.entity.Product;
import com.stockpilot.exception.ConflictException;
import com.stockpilot.exception.DuplicateResourceException;
import com.stockpilot.exception.ResourceNotFoundException;
import com.stockpilot.repository.ProductRepository;
import com.stockpilot.repository.PurchaseOrderRepository;
import com.stockpilot.repository.StockInwardRepository;
import com.stockpilot.repository.StockOutwardRepository;
import com.stockpilot.repository.StockTransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryService categoryService;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final StockInwardRepository stockInwardRepository;
    private final StockOutwardRepository stockOutwardRepository;
    private final StockTransactionRepository stockTransactionRepository;

    public ProductService(ProductRepository productRepository,
                          CategoryService categoryService,
                          PurchaseOrderRepository purchaseOrderRepository,
                          StockInwardRepository stockInwardRepository,
                          StockOutwardRepository stockOutwardRepository,
                          StockTransactionRepository stockTransactionRepository) {
        this.productRepository = productRepository;
        this.categoryService = categoryService;
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.stockInwardRepository = stockInwardRepository;
        this.stockOutwardRepository = stockOutwardRepository;
        this.stockTransactionRepository = stockTransactionRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> findAll() {
        return productRepository.findAllWithCategory()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse findById(Long id) {
        Product product = productRepository.findByIdWithCategory(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return toResponse(product);
    }

    @Transactional
    public ProductResponse create(ProductRequest request) {
        String sku = request.sku().trim().toUpperCase();
        if (productRepository.existsBySkuIgnoreCase(sku)) {
            throw new DuplicateResourceException("A product with SKU '" + sku + "' already exists.");
        }
        Category category = categoryService.findEntity(request.categoryId());
        Product product = new Product();
        applyRequest(product, request, sku, category);
        return toResponse(productRepository.save(product));
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest request) {
        Product product = findEntity(id);
        String sku = request.sku().trim().toUpperCase();
        if (productRepository.existsBySkuIgnoreCaseAndIdNot(sku, id)) {
            throw new DuplicateResourceException("A product with SKU '" + sku + "' already exists.");
        }
        Category category = categoryService.findEntity(request.categoryId());
        applyRequest(product, request, sku, category);
        return toResponse(productRepository.save(product));
    }

    @Transactional
    public void delete(Long id) {
        Product product = findEntity(id);
        if (purchaseOrderRepository.existsItemByProductId(id)
                || stockInwardRepository.existsByProductId(id)
                || stockOutwardRepository.existsByProductId(id)
                || stockTransactionRepository.existsByProductId(id)) {
            throw new ConflictException("Cannot delete product '" + product.getName()
                    + "' because it is referenced by purchase orders or stock history.");
        }
        productRepository.delete(product);
    }

    @Transactional(readOnly = true)
    public List<LowStockItemResponse> findLowStockItems() {
        return productRepository.findLowStockProducts()
                .stream()
                .map(p -> {
                    int deficit = Math.max(0, p.getMinStockLevel() - p.getQuantity());
                    String severity = p.getQuantity() == 0 ? "OUT_OF_STOCK" : "LOW_STOCK";
                    return new LowStockItemResponse(
                            p.getId(),
                            p.getName(),
                            p.getSku(),
                            p.getCategory().getName(),
                            p.getQuantity(),
                            p.getMinStockLevel(),
                            deficit,
                            p.getUnitPrice(),
                            severity
                    );
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public Product findEntity(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
    }

    private void applyRequest(Product product, ProductRequest request, String sku, Category category) {
        product.setName(request.name().trim());
        product.setSku(sku);
        product.setCategory(category);
        product.setDescription(request.description() == null ? null : request.description().trim());
        product.setQuantity(request.quantity());
        product.setUnitPrice(request.unitPrice());
        product.setMinStockLevel(request.minStockLevel());
    }

    private ProductResponse toResponse(Product p) {
        String status;
        if (p.getQuantity() <= 0) {
            status = "OUT_OF_STOCK";
        } else if (p.getQuantity() <= p.getMinStockLevel()) {
            status = "LOW_STOCK";
        } else {
            status = "IN_STOCK";
        }
        return new ProductResponse(
                p.getId(),
                p.getName(),
                p.getSku(),
                p.getCategory().getId(),
                p.getCategory().getName(),
                p.getDescription(),
                p.getQuantity(),
                p.getUnitPrice(),
                p.getMinStockLevel(),
                status,
                p.getCreatedAt(),
                p.getUpdatedAt()
        );
    }
}
