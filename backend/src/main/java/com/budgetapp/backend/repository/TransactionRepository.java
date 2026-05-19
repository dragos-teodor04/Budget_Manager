package com.budgetapp.backend.repository;

import com.budgetapp.backend.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TransactionRepository extends JpaRepository<Transaction, Integer> {

    List<Transaction> findByUserId(Integer userId);

    List<Transaction> findByUserIdAndType(Integer userId, String type);

    Optional<Transaction> findByIdAndUserId(Integer id, Integer userId);
}