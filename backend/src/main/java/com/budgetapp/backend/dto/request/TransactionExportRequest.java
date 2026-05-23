package com.budgetapp.backend.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
@Data
public class TransactionExportRequest {
    @NotNull
    private LocalDate startDate;
    @NotNull
    private LocalDate endDate;

}
