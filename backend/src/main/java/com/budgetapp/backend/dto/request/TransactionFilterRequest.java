package com.budgetapp.backend.dto.request;

import com.budgetapp.backend.enums.Category;
import com.budgetapp.backend.enums.TransactionType;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
@Data
public class TransactionFilterRequest {
    @NotNull
    private LocalDate startDate;
    @NotNull
    private LocalDate endDate;

    private TransactionType type;
    private Category category;
}
