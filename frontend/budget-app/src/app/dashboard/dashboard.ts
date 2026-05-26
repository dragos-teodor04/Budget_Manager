import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { TransactionResponse } from '../models/transaction.model';
import { TransactionService } from '../services/transaction.service';
import { TransactionModalService } from '../services/transaction-modal.service';
import { Sidebar } from '../shared/sidebar/sidebar';
import { CategoryLabelPipe } from '../pipes/category-label.pipe';
import { RoDatePipe } from '../pipes/ro-date.pipe';

@Component({
  selector: 'app-dashboard',
  imports: [Sidebar, BaseChartDirective, DecimalPipe, CategoryLabelPipe, RoDatePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private readonly service = inject(TransactionService);
  private readonly modalService = inject(TransactionModalService);

  protected readonly Object = Object;

  transactions = signal<TransactionResponse[]>([]);
  loading = signal(false);

  monthlyTransactions = computed(() => {
    const start = this.firstDayOfMonth();
    const end = this.lastDayOfMonth();
    return this.transactions().filter(t =>
      t.transactionDate >= start && t.transactionDate <= end
    );
  });

  balance = computed(() => {
    const all = this.transactions();
    const income = all.filter(t => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0);
    const expenses = all.filter(t => t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0);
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

  recentTransactions = computed(() => this.monthlyTransactions().slice(0, 5));

  doughnutData = computed<ChartData<'doughnut'>>(() => ({
    labels: Object.keys(this.expenseByCategory()),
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
      if (this.modalService.savedAt() > 0) {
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
      const today = new Date().toISOString().split('T')[0];
      const data = await firstValueFrom(
        this.service.getFiltered('2000-01-01', today)
      );
      this.transactions.set(data);
    } finally {
      this.loading.set(false);
    }
  }

  private firstDayOfMonth(): string {
    const d = new Date();
    d.setDate(1);
    return d.toISOString().split('T')[0];
  }

  private lastDayOfMonth(): string {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    d.setDate(0);
    return d.toISOString().split('T')[0];
  }
}
