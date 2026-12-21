package com.stockpilot.repository;

import com.stockpilot.entity.StockTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StockTransactionRepository extends JpaRepository<StockTransaction, Long> {
    boolean existsByProductId(Long productId);
    List<StockTransaction> findByProductIdOrderByCreatedAtDescIdDesc(Long productId);
}
