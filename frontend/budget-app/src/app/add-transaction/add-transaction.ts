import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { TransactionModalService } from '../services/transaction-modal.service';
import { TransactionService } from '../services/transaction.service';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TransactionRequest, TransactionType, TransactionCategory } from '../models/transaction.model';
import { CategoryLabelPipe } from '../pipes/category-label.pipe';
import { today } from '../utils/date.utils';

@Component({
  selector: 'app-add-transaction',
  imports: [ReactiveFormsModule, CategoryLabelPipe, CurrencyPipe],
  templateUrl: './add-transaction.html',
  styleUrl: './add-transaction.scss',
})
export class AddTransaction implements OnInit {
  private modalService = inject(TransactionModalService);
  private transactionService = inject(TransactionService);
  private currencyPipe = inject(CurrencyPipe);

  loading = signal(false);
  error = signal<string | null>(null);
  editingTransaction = this.modalService.editingTransaction;

  title = computed(() => this.editingTransaction() ? 'Editează tranzacția' : 'Adaugă tranzacție');
  submitLabel = computed(() => this.editingTransaction() ? 'Salvează' : 'Adaugă');

  protected currentBalance = signal(0);
  protected balanceLoaded = signal(false);

  form = new FormGroup({
    amount: new FormControl<number | null>(null, [Validators.required, Validators.min(0.01)]),
    type: new FormControl<TransactionType | null>(null, Validators.required),
    category: new FormControl<TransactionCategory | null>(null, Validators.required),
    description: new FormControl(''),
    transactionDate: new FormControl(today(), Validators.required),
  });

  async ngOnInit(): Promise<void> {
    const tx = this.editingTransaction();
    if (tx) this.form.patchValue(tx);
    await this.loadBalance();
  }

  private async loadBalance(): Promise<void> {
    try {
      const data = await firstValueFrom(
        this.transactionService.getFiltered('2000-01-01', today())
      );
      const income = data.filter(t => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0);
      const expenses = data.filter(t => t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0);
      this.currentBalance.set(income - expenses);
    } finally {
      this.balanceLoaded.set(true);
    }
  }

  submit(): void {
    if (this.form.invalid) return;

    const { type, amount } = this.form.value;
    const editing = this.editingTransaction();

    if (type === 'EXPENSE') {
      let available = this.currentBalance();
      if (editing) {
        available = editing.type === 'INCOME'
          ? available - editing.amount
          : available + editing.amount;
      }

      if (amount !> available) {
        this.error.set(`Sold insuficient. Soldul disponibil este ${this.currencyPipe.transform(available, 'RON', 'code', '1.2-2')}.`);
        return;
      }
    }

    const body = this.form.value as TransactionRequest;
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
        this.error.set('A apărut o eroare.');
      }
    });
  }

  close(): void {
    this.modalService.close();
  }

  readonly types: TransactionType[] = ['INCOME', 'EXPENSE'];
  readonly categories: TransactionCategory[] = ['FOOD', 'TRANSPORT', 'HOUSING', 'SHOPPING', 'UTILITIES', 'ENTERTAINMENT', 'HEALTH', 'EDUCATION', 'SALARY', 'OTHER'];
}
