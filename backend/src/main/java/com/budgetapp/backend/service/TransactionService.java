package com.budgetapp.backend.service;

import com.budgetapp.backend.dto.request.TransactionRequest;
import com.budgetapp.backend.dto.response.TransactionResponse;
import com.budgetapp.backend.entity.Transaction;
import com.budgetapp.backend.entity.User;
import com.budgetapp.backend.enums.Category;
import com.budgetapp.backend.enums.TransactionType;
import com.budgetapp.backend.repository.TransactionRepository;
import com.budgetapp.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    public TransactionResponse addTransaction(Integer userId, TransactionRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Transaction transaction = new Transaction();
        transaction.setUser(user);
        transaction.setAmount(request.getAmount());
        transaction.setType(request.getType());
        transaction.setCategory(request.getCategory());
        transaction.setDescription(request.getDescription());
        transaction.setTransactionDate(request.getTransactionDate());
        transaction.setCreatedAt(Instant.now());

        transactionRepository.save(transaction);

        return new TransactionResponse(
                transaction.getId(),
                transaction.getAmount(),
                transaction.getType(),
                transaction.getCategory(),
                transaction.getDescription(),
                transaction.getTransactionDate(),
                transaction.getCreatedAt()
        );
    }

    public List<TransactionResponse> getTransactionsByUser(Integer userId) {
        return transactionRepository.findByUserId(userId).stream()
            .map(t -> toResponse(t))
                .toList();
    }

    public TransactionResponse updateTransaction(Integer transactionId, Integer userId, TransactionRequest request) {
        Transaction transaction = transactionRepository.findByIdAndUserId(transactionId, userId)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));

        transaction.setAmount(request.getAmount());
        transaction.setType(request.getType());
        transaction.setCategory(request.getCategory());
        transaction.setDescription(request.getDescription());
        transaction.setTransactionDate(request.getTransactionDate());

        transactionRepository.save(transaction);

        return toResponse(transaction);
    }

    public List<TransactionResponse> filterTransactions(Integer userId, LocalDate startDate, LocalDate endDate, TransactionType type, Category category) {
        return transactionRepository.findByFilter(userId, startDate, endDate, type, category)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public void deleteTransaction(Integer transactionId, Integer userId) {
        Transaction transaction = transactionRepository.findByIdAndUserId(transactionId, userId)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));
        transactionRepository.delete(transaction);
    }

    public byte[] exportToCsv(Integer userId, LocalDate startDate, LocalDate endDate) {
        List<Transaction> transactions =
                transactionRepository.findByFilter(userId, startDate, endDate, null, null);

        StringBuilder sb = new StringBuilder("Data,Tip,Categorie,Suma,Descriere\n");
        for (Transaction t : transactions) {
            sb.append(t.getTransactionDate()).append(",")
              .append(t.getType()).append(",")
              .append(t.getCategory()).append(",")
              .append(t.getAmount()).append(",")
              .append(escapeCsv(t.getDescription())).append("\n");
        }

        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    private String escapeCsv(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }

    private TransactionResponse toResponse(Transaction t){
        return new TransactionResponse(
                t.getId(),
                t.getAmount(),
                t.getType(),
                t.getCategory(),
                t.getDescription(),
                t.getTransactionDate(),
                t.getCreatedAt());
    }
}
