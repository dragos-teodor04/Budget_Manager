package com.budgetapp.backend.dto.response;

import com.budgetapp.backend.enums.Category;
import com.budgetapp.backend.enums.TransactionType;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Data
@AllArgsConstructor
public class TransactionResponse {
    private Integer id;
    private BigDecimal amount;
    private TransactionType type;
    private Category category;
    private String description;
    private LocalDate transactionDate;
    private Instant createdAt;
}
