 import { Component, computed, effect, HostListener, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { TransactionResponse, TransactionType, TransactionCategory } from '../models/transaction.model';
import { TransactionService } from '../services/transaction.service';
import { TransactionModalService } from '../services/transaction-modal.service';
import { Sidebar } from "../shared/sidebar/sidebar";
import { CategoryLabelPipe } from '../pipes/category-label.pipe';
import { RoDatePipe } from '../pipes/ro-date.pipe';
import { firstDayOfMonth, lastDayOfMonth } from '../utils/date.utils';

@Component({
  selector: 'app-transactions',
  imports: [FormsModule, Sidebar, CurrencyPipe, CategoryLabelPipe, RoDatePipe],
  templateUrl: './transactions.html',
  styleUrl: './transactions.scss',
})
export class Transactions implements OnInit {
  private readonly service = inject(TransactionService);
  protected readonly modalService = inject(TransactionModalService);

  private readonly initialSavedAt = this.modalService.savedAt();

  constructor() {
    effect(() => {
      if (this.modalService.savedAt() > this.initialSavedAt) {
        this.loadTransactions();
      }
    });
  }

  startDate = signal(firstDayOfMonth());
  endDate = signal(lastDayOfMonth());

  selectedType = signal<TransactionType | ''>('');
  selectedCategory = signal<TransactionCategory | ''>('');

  readonly categories: TransactionCategory[] = [
    'FOOD', 'TRANSPORT', 'HOUSING', 'SHOPPING', 'UTILITIES',
    'ENTERTAINMENT', 'HEALTH', 'EDUCATION', 'SALARY', 'OTHER'
  ];

  readonly pageSize = 10;
  transactions = signal<TransactionResponse[]>([]);
  currentPage = signal(0);
  loading = signal(false);
  error = signal('');
  pendingDeleteId = signal<number | null>(null);
  openMenuId = signal<number | null>(null);

  pagedTransactions = computed(() => {
    const start = this.currentPage() * this.pageSize;
    return this.transactions().slice(start, start + this.pageSize);
  });

  totalPages = computed(() =>
    Math.ceil(this.transactions().length / this.pageSize)
  );

  ngOnInit(): void {
    this.loadTransactions();
  }

  async loadTransactions(): Promise<void> {
    if (this.startDate() > this.endDate()) {
      this.error.set('Data de început nu poate fi după data de sfârșit.');
      return;
    }
    this.loading.set(true);
    this.error.set('');
    try {
      const type = this.selectedType() || undefined;
      const category = this.selectedCategory() || undefined;
      const data = await firstValueFrom(this.service.getFiltered(this.startDate(), this.endDate(), type, category));
      this.transactions.set(data);
      this.currentPage.set(0);
    } catch {
      this.error.set('Eroare la incarcarea tranzactiilor.');
    } finally {
      this.loading.set(false);
    }
  }

  applyFilter(): void {
    this.loadTransactions();
  }

  resetFilters(): void {
    this.selectedType.set('');
    this.selectedCategory.set('');
    this.loadTransactions();
  }

  async downloadCsv(): Promise<void> {
    try {
      const blob = await firstValueFrom(this.service.exportCsv(this.startDate(), this.endDate()));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'transactions.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      this.error.set('Eroare la exportul CSV.');
    }
  }

  @HostListener('document:click')
  closeMenu(): void {
    this.openMenuId.set(null);
  }

  toggleMenu(id: number): void {
    this.openMenuId.update(current => current === id ? null : id);
  }

  openEdit(t: TransactionResponse): void {
    this.openMenuId.set(null);
    this.modalService.open(t);
  }

  confirmDelete(id: number): void {
    this.openMenuId.set(null);
    this.pendingDeleteId.set(id);
  }

  cancelDelete(): void {
    this.pendingDeleteId.set(null);
  }

  async executeDelete(id: number): Promise<void> {
    this.pendingDeleteId.set(null);
    this.loading.set(true);
    try {
      await firstValueFrom(this.service.deleteTransaction(id));
      await this.loadTransactions();
    } catch {
      this.error.set('Eroare la ștergerea tranzacției.');
    } finally {
      this.loading.set(false);
    }
  }

  prevPage(): void {
    if (this.currentPage() > 0) this.currentPage.update(p => p - 1);
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages() - 1) this.currentPage.update(p => p + 1);
  }

}
