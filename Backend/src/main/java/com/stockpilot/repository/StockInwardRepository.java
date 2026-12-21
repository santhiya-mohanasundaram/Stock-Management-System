package com.stockpilot.repository;

import com.stockpilot.entity.StockInward;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface StockInwardRepository extends JpaRepository<StockInward, Long> {
    boolean existsByProductId(Long productId);
    boolean existsBySupplierId(Long supplierId);

    @Query("SELECT si FROM StockInward si JOIN FETCH si.product LEFT JOIN FETCH si.supplier ORDER BY si.entryDate DESC, si.id DESC")
    List<StockInward> findAllWithDetails();
}
