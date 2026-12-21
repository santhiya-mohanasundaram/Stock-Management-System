package com.stockpilot.repository;

import com.stockpilot.entity.PurchaseOrder;
import com.stockpilot.entity.PurchaseOrderStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, Long> {
    boolean existsBySupplierId(Long supplierId);
    boolean existsByPoNumberIgnoreCase(String poNumber);
    long countByStatus(PurchaseOrderStatus status);

    @Query("SELECT COUNT(i) > 0 FROM PurchaseOrderItem i WHERE i.product.id = :productId")
    boolean existsItemByProductId(@Param("productId") Long productId);

    @Query("SELECT DISTINCT po FROM PurchaseOrder po JOIN FETCH po.supplier LEFT JOIN FETCH po.items i LEFT JOIN FETCH i.product ORDER BY po.orderDate DESC, po.id DESC")
    List<PurchaseOrder> findAllWithDetails();

    @Query("SELECT DISTINCT po FROM PurchaseOrder po JOIN FETCH po.supplier LEFT JOIN FETCH po.items i LEFT JOIN FETCH i.product WHERE po.id = :id")
    Optional<PurchaseOrder> findByIdWithDetails(@Param("id") Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT po FROM PurchaseOrder po WHERE po.id = :id")
    Optional<PurchaseOrder> findByIdForUpdate(@Param("id") Long id);

    @Query("SELECT DISTINCT po FROM PurchaseOrder po JOIN FETCH po.supplier LEFT JOIN FETCH po.items i LEFT JOIN FETCH i.product " +
           "WHERE (:startDate IS NULL OR po.orderDate >= :startDate) " +
           "AND (:endDate IS NULL OR po.orderDate <= :endDate) " +
           "ORDER BY po.orderDate DESC, po.id DESC")
    List<PurchaseOrder> findByDateRange(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
}
