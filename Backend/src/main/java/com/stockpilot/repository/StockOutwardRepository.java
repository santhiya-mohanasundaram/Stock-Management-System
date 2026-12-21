package com.stockpilot.repository;

import com.stockpilot.entity.StockOutward;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface StockOutwardRepository extends JpaRepository<StockOutward, Long> {
    boolean existsByProductId(Long productId);

    @Query("SELECT so FROM StockOutward so JOIN FETCH so.product ORDER BY so.entryDate DESC, so.id DESC")
    List<StockOutward> findAllWithDetails();
}
