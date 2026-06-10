import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { TransactionResponse } from '../models/transaction.model';
import { TransactionService } from '../services/transaction.service';
import { TransactionModalService } from '../services/transaction-modal.service';
import { Sidebar } from '../shared/sidebar/sidebar';
import { CategoryLabelPipe, LABELS } from '../pipes/category-label.pipe';
import { RoDatePipe } from '../pipes/ro-date.pipe';
import { today, firstDayOfMonth, lastDayOfMonth } from '../utils/date.utils';

@Component({
  selector: 'app-dashboard',
  imports: [Sidebar, BaseChartDirective, CurrencyPipe, CategoryLabelPipe, RoDatePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private readonly service = inject(TransactionService);
  private readonly modalService = inject(TransactionModalService);

  private readonly initialSavedAt = this.modalService.savedAt();

  protected readonly Object = Object;

  transactions = signal<TransactionResponse[]>([]);
  loading = signal(false);

  monthlyTransactions = computed(() => {
    const start = firstDayOfMonth();
    const end = lastDayOfMonth();
    return this.transactions().filter(t =>
      t.transactionDate >= start && t.transactionDate <= end
    );
  });

  balance = computed(() => {
    const all = this.transactions();
    const income = all.filter(t => t.type === 'INCOME')
    .reduce((s, t) => s + t.amount, 0);
    const expenses = all.filter(t => t.type === 'EXPENSE')
    .reduce((s, t) => s + t.amount, 0);
    return income - expenses;
  });

  income = computed(() =>
    this.monthlyTransactions().filter(t => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0)
  );
  expenses = computed(() =>
    this.monthlyTransactions().filter(t => t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0)
  );

  expenseByCategory = computed(() => {
    const map: Record<string, number> = {};
    this.monthlyTransactions()
      .filter(t => t.type === 'EXPENSE')
      .forEach(t => { map[t.category] = (map[t.category] ?? 0) + t.amount; });
    return map;
  });

  recentTransactions = computed(() => this.transactions().slice(0, 5));

  doughnutData = computed<ChartData<'doughnut'>>(() => ({
    labels: Object.keys(this.expenseByCategory()).map(k => LABELS[k] ?? k),
    datasets: [{ data: Object.values(this.expenseByCategory()), borderWidth: 1 }],
  }));

  doughnutOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    plugins: { legend: { position: 'bottom' } },
  };

  readonly monthTitle = new Intl.DateTimeFormat('ro-RO', { month: 'long', year: 'numeric' })
    .format(new Date())
    .replace(/^\w/, c => c.toUpperCase());

  constructor() {
    effect(() => {
      if (this.modalService.savedAt() > this.initialSavedAt) {
        this.load();
      }
    });
  }

  ngOnInit(): void {
    this.load();
  }

  private async load(): Promise<void> {
    this.loading.set(true);
    try {
      const data = await firstValueFrom(
        this.service.getFiltered('2000-01-01', today())
      );
      this.transactions.set(data);
    } finally {
      this.loading.set(false);
    }
  }
}
