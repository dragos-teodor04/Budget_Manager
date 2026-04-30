package com.budgetapp.backend.dto.request;

import com.budgetapp.backend.enums.Category;
import com.budgetapp.backend.enums.TransactionType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class TransactionRequest {
    @NotNull
    @Positive
    private BigDecimal amount;
    @NotNull
    private TransactionType type;
    @NotNull
    private Category category;
    private String description;
    @NotNull
    private LocalDate transactionDate;
}
