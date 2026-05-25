import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { TransactionModalService } from '../services/transaction-modal.service';
import { TransactionService } from '../services/transaction.service';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TransactionRequest, TransactionType, TransactionCategory } from '../models/transaction.model';
import { CategoryLabelPipe } from '../pipes/category-label.pipe';

@Component({
  selector: 'app-add-transaction',
  imports: [ReactiveFormsModule, CategoryLabelPipe],
  templateUrl: './add-transaction.html',
  styleUrl: './add-transaction.scss',
})
export class AddTransaction implements OnInit{
  private modalService = inject(TransactionModalService);
  private transactionService = inject(TransactionService);
  loading = signal(false);
  error = signal<string | null>(null);
  editingTransaction = this.modalService.editingTransaction;
title = computed(() => this.editingTransaction() ? 'Editează tranzacția' : 'Adaugă tranzacție');
submitLabel = computed(() => this.editingTransaction() ? 'Salvează' : 'Adaugă');
  form = new FormGroup({
    amount: new FormControl<number| null>(null, [Validators.required, Validators.min(0.01)]),
    type: new FormControl<TransactionType | null>(null, Validators.required),
    category: new FormControl<TransactionCategory | null>(null, Validators.required),
    description: new FormControl(''),
    transactionDate: new FormControl(new Date().toISOString().split('T')[0], Validators.required),
  });

  ngOnInit() {
    const tx = this.editingTransaction();
    if(tx){
      this.form.patchValue(tx)
    }
  }
  submit(){
    if(this.form.invalid) return;
    const body = this.form.value as TransactionRequest;
    const editing = this.editingTransaction();
    this.loading.set(true);
    this.error.set(null);

    const request$ = editing
      ? this.transactionService.updateTransaction(editing.id, body)
      : this.transactionService.createTransaction(body);

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        this.modalService.savedAt.update(n => n + 1);
        this.modalService.close();
      },
      error: () => {
        this.loading.set(false);
        this.error.set('A aparut o eroare.')
      }
    });
  }

  close(){
    this.modalService.close();
  }

  readonly types: TransactionType[] = ['INCOME', 'EXPENSE'];
  readonly categories: TransactionCategory[] = ['FOOD', 'TRANSPORT', 'HOUSING', 'SHOPPING', 'UTILITIES', 'ENTERTAINMENT', 'HEALTH', 'EDUCATION', 'SALARY', 'OTHER'];


}
