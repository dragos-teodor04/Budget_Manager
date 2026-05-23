package com.budgetapp.backend.controller;

import com.budgetapp.backend.dto.request.TransactionExportRequest;
import com.budgetapp.backend.dto.request.TransactionFilterRequest;
import com.budgetapp.backend.dto.request.TransactionRequest;
import com.budgetapp.backend.dto.response.TransactionResponse;
import com.budgetapp.backend.entity.User;
import com.budgetapp.backend.repository.UserRepository;
import com.budgetapp.backend.service.TransactionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;
    private final UserRepository userRepository;

    private Integer resolveUserId() {
        String email = (String) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return user.getId();
    }

    @PostMapping
    public ResponseEntity<TransactionResponse> create(@Valid @RequestBody TransactionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(transactionService.addTransaction(resolveUserId(), request));
    }

    @GetMapping
    public ResponseEntity<List<TransactionResponse>> getAll() {
        return ResponseEntity.ok(transactionService.getTransactionsByUser(resolveUserId()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TransactionResponse> update(@PathVariable Integer id,
                                                      @Valid @RequestBody TransactionRequest request) {
        return ResponseEntity.ok(transactionService.updateTransaction(id, resolveUserId(), request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        transactionService.deleteTransaction(id, resolveUserId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/filter")
    public ResponseEntity<List<TransactionResponse>> filter(
            @ModelAttribute @Valid TransactionFilterRequest request) {
        return ResponseEntity.ok(transactionService.filterTransactions(
                resolveUserId(),
                request.getStartDate(),
                request.getEndDate(),
                request.getType(),
                request.getCategory()
        ));
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> export(
            @ModelAttribute @Valid TransactionExportRequest request) {
        byte[] csv = transactionService.exportToCsv(
                resolveUserId(),
                request.getStartDate(),
                request.getEndDate()
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv; charset=UTF-8"));
        headers.setContentDispositionFormData("attachment", "transactions.csv");

        return ResponseEntity.ok().headers(headers).body(csv);
    }
}