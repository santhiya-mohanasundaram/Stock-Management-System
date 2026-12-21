package com.stockpilot.service;

import com.stockpilot.dto.SupplierRequest;
import com.stockpilot.dto.SupplierResponse;
import com.stockpilot.entity.Supplier;
import com.stockpilot.exception.ConflictException;
import com.stockpilot.exception.DuplicateResourceException;
import com.stockpilot.exception.ResourceNotFoundException;
import com.stockpilot.repository.PurchaseOrderRepository;
import com.stockpilot.repository.StockInwardRepository;
import com.stockpilot.repository.SupplierRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class SupplierService {

    private final SupplierRepository supplierRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final StockInwardRepository stockInwardRepository;

    public SupplierService(SupplierRepository supplierRepository,
                           PurchaseOrderRepository purchaseOrderRepository,
                           StockInwardRepository stockInwardRepository) {
        this.supplierRepository = supplierRepository;
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.stockInwardRepository = stockInwardRepository;
    }

    @Transactional(readOnly = true)
    public List<SupplierResponse> findAll() {
        return supplierRepository.findAll(Sort.by(Sort.Direction.ASC, "name"))
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public SupplierResponse create(SupplierRequest request) {
        String email = normalize(request.email());
        if (email != null && !email.isEmpty() && supplierRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("Supplier with email '" + email + "' already exists.");
        }
        Supplier supplier = new Supplier();
        applyRequest(supplier, request, email);
        return toResponse(supplierRepository.save(supplier));
    }

    @Transactional
    public SupplierResponse update(Long id, SupplierRequest request) {
        Supplier supplier = findEntity(id);
        String email = normalize(request.email());
        if (email != null && !email.isEmpty() && supplierRepository.existsByEmailIgnoreCaseAndIdNot(email, id)) {
            throw new DuplicateResourceException("Supplier with email '" + email + "' already exists.");
        }
        applyRequest(supplier, request, email);
        return toResponse(supplierRepository.save(supplier));
    }

    @Transactional
    public void delete(Long id) {
        Supplier supplier = findEntity(id);
        if (purchaseOrderRepository.existsBySupplierId(id) || stockInwardRepository.existsBySupplierId(id)) {
            throw new ConflictException("Cannot delete supplier '" + supplier.getName()
                    + "' because it is referenced by purchase orders or stock inward entries.");
        }
        supplierRepository.delete(supplier);
    }

    @Transactional(readOnly = true)
    public Supplier findEntity(Long id) {
        return supplierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found with id: " + id));
    }

    private void applyRequest(Supplier supplier, SupplierRequest request, String email) {
        supplier.setName(request.name().trim());
        supplier.setContactPerson(normalize(request.contactPerson()));
        supplier.setPhone(normalize(request.phone()));
        supplier.setEmail(email == null || email.isEmpty() ? null : email.toLowerCase());
        supplier.setAddress(normalize(request.address()));
    }

    private SupplierResponse toResponse(Supplier supplier) {
        return new SupplierResponse(
                supplier.getId(),
                supplier.getName(),
                supplier.getContactPerson(),
                supplier.getPhone(),
                supplier.getEmail(),
                supplier.getAddress(),
                supplier.getCreatedAt(),
                supplier.getUpdatedAt()
        );
    }

    private String normalize(String value) {
        return value == null ? null : value.trim();
    }
}
