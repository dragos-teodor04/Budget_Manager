package com.budgetapp.backend.repository;

import com.budgetapp.backend.entity.Transaction;
import com.budgetapp.backend.enums.Category;
import com.budgetapp.backend.enums.TransactionType;
import org.springframework.cglib.core.Local;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

public interface TransactionRepository extends JpaRepository<Transaction, Integer> {

    List<Transaction> findByUserId(Integer userId);

    List<Transaction> findByUserIdAndType(Integer userId, String type);

    Optional<Transaction> findByIdAndUserId(Integer id, Integer userId);

    @Query("""
    SELECT t FROM Transaction t
    WHERE t.user.id = :userId
    AND t.transactionDate BETWEEN :startDate AND :endDate
    AND (:type IS NULL OR t.type = :type)
    AND (:category IS NULL OR t.category = :category)
    ORDER BY t.transactionDate DESC
""")
    List<Transaction> findByFilter(
            @Param("userId") Integer userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("type")TransactionType type,
            @Param("category")Category category);
}