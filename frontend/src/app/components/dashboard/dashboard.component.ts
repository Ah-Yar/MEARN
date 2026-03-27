import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ExpenseService, ExpenseSummary, CATEGORY_META } from '../../services/expense.service';
import { SidebarComponent } from '../shared/sidebar/sidebar.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, CurrencyPipe, SidebarComponent],
  template: `
    <div class="min-h-screen bg-slate-900 text-slate-50 flex">
      <app-sidebar />

      <!-- Main Content -->
      <main class="flex-1 ml-64 p-8 overflow-y-auto">
        <!-- Header -->
        <div class="flex items-center justify-between mb-8">
          <div>
            <p class="text-slate-400 text-sm">Good {{ timeOfDay() }},</p>
            <h1 class="text-2xl font-bold text-slate-50 mt-0.5">
              {{ authService.userName() }} 👋
            </h1>
          </div>
          <div class="text-sm text-slate-400">{{ summary()?.month }}</div>
        </div>

        @if (isLoading()) {
          <div class="flex items-center justify-center py-20">
            <span class="w-8 h-8 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin"></span>
          </div>
        } @else {
          <!-- Summary Cards -->
          <div class="grid grid-cols-3 gap-5 mb-8">
            <!-- Balance -->
            <div class="bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-2xl p-6 col-span-1">
              <div class="flex items-center gap-3 mb-4">
                <div class="w-9 h-9 rounded-xl bg-sky-500/15 flex items-center justify-center">
                  <span class="text-lg">💎</span>
                </div>
                <span class="text-sm font-medium text-slate-400">Total Balance</span>
              </div>
              <p class="text-4xl font-bold tracking-tight"
                 [class]="(summary()?.balance ?? 0) >= 0 ? 'text-sky-400' : 'text-rose-400'">
                {{ summary()?.balance | currency }}
              </p>
              <p class="text-xs text-slate-500 mt-2">This month's net</p>
            </div>

            <!-- Income -->
            <div class="bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-2xl p-6">
              <div class="flex items-center gap-3 mb-4">
                <div class="w-9 h-9 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                  <span class="text-lg">📈</span>
                </div>
                <span class="text-sm font-medium text-slate-400">Monthly Income</span>
              </div>
              <p class="text-3xl font-bold tracking-tight text-emerald-400">
                {{ summary()?.monthlyIncome | currency }}
              </p>
              <p class="text-xs text-slate-500 mt-2">Total earned</p>
            </div>

            <!-- Expenses -->
            <div class="bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-2xl p-6">
              <div class="flex items-center gap-3 mb-4">
                <div class="w-9 h-9 rounded-xl bg-rose-500/15 flex items-center justify-center">
                  <span class="text-lg">📉</span>
                </div>
                <span class="text-sm font-medium text-slate-400">Monthly Expenses</span>
              </div>
              <p class="text-3xl font-bold tracking-tight text-rose-400">
                {{ summary()?.monthlyExpenses | currency }}
              </p>
              <p class="text-xs text-slate-500 mt-2">Total spent</p>
            </div>
          </div>

          <!-- Category Breakdown -->
          <div class="bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-2xl p-6 mb-8">
            <h2 class="text-base font-semibold text-slate-200 mb-5">Spending by Category</h2>

            @if ((summary()?.categoryBreakdown?.length ?? 0) === 0) {
              <p class="text-slate-500 text-sm text-center py-6">No expenses this month yet.</p>
            } @else {
              <div class="space-y-3">
                @for (cat of summary()?.categoryBreakdown; track cat._id) {
                  <div>
                    <div class="flex items-center justify-between mb-1.5">
                      <div class="flex items-center gap-2">
                        <span class="text-sm">{{ getCategoryEmoji(cat._id) }}</span>
                        <span class="text-sm text-slate-300">{{ cat._id }}</span>
                        <span class="text-xs text-slate-500">({{ cat.count }})</span>
                      </div>
                      <span class="text-sm font-semibold text-slate-200">
                        {{ cat.total | currency }}
                      </span>
                    </div>
                    <div class="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        class="h-full bg-sky-500 rounded-full transition-all duration-500"
                        [style.width.%]="getBarWidth(cat.total)"
                      ></div>
                    </div>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Quick Actions -->
          <div class="flex gap-4">
            <a
              routerLink="/expenses"
              class="flex items-center gap-2 px-5 py-2.5 bg-sky-500 hover:bg-sky-400 transition-all
                     rounded-xl text-white font-semibold text-sm shadow-lg shadow-sky-500/20"
            >
              <span>➕</span> Add Transaction
            </a>
            <a
              routerLink="/expenses"
              class="flex items-center gap-2 px-5 py-2.5 bg-slate-700 hover:bg-slate-600 transition-all
                     rounded-xl text-slate-200 font-semibold text-sm"
            >
              <span>📋</span> View All
            </a>
          </div>
        }
      </main>
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  summary = this.expenseService.summary;
  isLoading = signal(true);

  constructor(
    public authService: AuthService,
    private expenseService: ExpenseService
  ) {}

  ngOnInit() {
    this.expenseService.loadSummary().subscribe({
      complete: () => this.isLoading.set(false),
      error: () => this.isLoading.set(false),
    });
  }

  timeOfDay(): string {
    const h = new Date().getHours();
    if (h < 12) return 'morning';
    if (h < 17) return 'afternoon';
    return 'evening';
  }

  getCategoryEmoji(cat: string): string {
    const map: Record<string, string> = {
      'Food & Dining': '🍔', Transport: '🚗', Utilities: '⚡',
      Entertainment: '🎬', Shopping: '🛍️', Healthcare: '❤️‍🩹',
      Education: '📚', Travel: '✈️', Income: '💰', Other: '📌',
    };
    return map[cat] ?? '📌';
  }

  getBarWidth(amount: number): number {
    const max = Math.max(...(this.summary()?.categoryBreakdown?.map((c) => c.total) ?? [1]));
    return max > 0 ? (amount / max) * 100 : 0;
  }
}
