import { Injectable, signal } from '@angular/core';
import { TransactionResponse } from '../models/transaction.model';

@Injectable({ providedIn: 'root' })
export class TransactionModalService {
  isOpen = signal(false);
  editingTransaction = signal<TransactionResponse | null>(null);
  savedAt = signal(0);

  open(transaction?: TransactionResponse): void {
    this.editingTransaction.set(transaction ?? null);
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
    this.editingTransaction.set(null);
  }
}
