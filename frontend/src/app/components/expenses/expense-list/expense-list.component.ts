import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { ExpenseService, Expense, ExpenseCategory, CATEGORY_META } from '../../../services/expense.service';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { ExpenseModalComponent } from '../expense-modal/expense-modal.component';

const CATEGORY_EMOJIS: Record<string, string> = {
  'Food & Dining': '🍔', 'Transport': '🚗', 'Utilities': '⚡',
  'Entertainment': '🎬', 'Shopping': '🛍️', 'Healthcare': '❤️‍🩹',
  'Education': '📚', 'Travel': '✈️', 'Income': '💰', 'Other': '📌',
};

@Component({
  selector: 'app-expense-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CurrencyPipe, DatePipe, SidebarComponent, ExpenseModalComponent],
  template: `
    <div class="min-h-screen bg-slate-900 text-slate-50 flex">
      <app-sidebar />

      <main class="flex-1 ml-64 p-8 overflow-y-auto">
        <!-- Header -->
        <div class="flex items-center justify-between mb-8">
          <div>
            <h1 class="text-2xl font-bold text-slate-50">Transactions</h1>
            <p class="text-slate-400 text-sm mt-0.5">
              {{ pagination().total }} total entries
            </p>
          </div>
          <button
            (click)="openModal()"
            class="flex items-center gap-2 px-5 py-2.5 bg-sky-500 hover:bg-sky-400 transition-all
                   rounded-xl text-white font-semibold text-sm shadow-lg shadow-sky-500/20"
          >
            ➕ Add Transaction
          </button>
        </div>

        <!-- Filters -->
        <div class="bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-2xl p-5 mb-6">
          <div class="flex flex-wrap gap-3 items-end">
            <!-- Category Filter -->
            <div class="flex-1 min-w-36">
              <label class="block text-xs text-slate-400 mb-1.5 uppercase tracking-wide">Category</label>
              <select
                [value]="activeCategory()"
                (change)="onCategoryChange($event)"
                class="w-full px-3 py-2 bg-slate-900/60 border border-slate-600 rounded-xl text-slate-300
                       text-sm focus:outline-none focus:border-sky-500 [color-scheme:dark]"
              >
                <option value="">All Categories</option>
                @for (cat of categories; track cat) {
                  <option [value]="cat">{{ getCategoryEmoji(cat) }} {{ cat }}</option>
                }
              </select>
            </div>

            <!-- Type Filter -->
            <div class="flex-1 min-w-32">
              <label class="block text-xs text-slate-400 mb-1.5 uppercase tracking-wide">Type</label>
              <select
                [value]="activeType()"
                (change)="onTypeChange($event)"
                class="w-full px-3 py-2 bg-slate-900/60 border border-slate-600 rounded-xl text-slate-300
                       text-sm focus:outline-none focus:border-sky-500 [color-scheme:dark]"
              >
                <option value="">All Types</option>
                <option value="expense">Expenses</option>
                <option value="income">Income</option>
              </select>
            </div>

            <!-- Date From -->
            <div class="flex-1 min-w-36">
              <label class="block text-xs text-slate-400 mb-1.5 uppercase tracking-wide">From</label>
              <input
                type="date"
                [value]="startDate()"
                (change)="onStartDateChange($event)"
                class="w-full px-3 py-2 bg-slate-900/60 border border-slate-600 rounded-xl text-slate-300
                       text-sm focus:outline-none focus:border-sky-500 [color-scheme:dark]"
              />
            </div>

            <!-- Date To -->
            <div class="flex-1 min-w-36">
              <label class="block text-xs text-slate-400 mb-1.5 uppercase tracking-wide">To</label>
              <input
                type="date"
                [value]="endDate()"
                (change)="onEndDateChange($event)"
                class="w-full px-3 py-2 bg-slate-900/60 border border-slate-600 rounded-xl text-slate-300
                       text-sm focus:outline-none focus:border-sky-500 [color-scheme:dark]"
              />
            </div>

            <!-- Clear Filters -->
            <button
              (click)="clearFilters()"
              class="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-xl text-slate-400 hover:text-slate-200
                     text-sm transition-all"
            >
              Clear
            </button>
          </div>
        </div>

        <!-- Expense List -->
        @if (isLoading()) {
          <div class="flex items-center justify-center py-20">
            <span class="w-8 h-8 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin"></span>
          </div>
        } @else if (expenses().length === 0) {
          <div class="text-center py-20">
            <p class="text-4xl mb-4">📭</p>
            <p class="text-slate-400">No transactions found.</p>
            <button (click)="openModal()" class="mt-4 text-sky-400 hover:text-sky-300 text-sm font-medium transition-colors">
              Add your first transaction →
            </button>
          </div>
        } @else {
          <div class="space-y-2">
            @for (expense of expenses(); track expense._id) {
              <div class="bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-2xl p-4
                          hover:border-slate-600 transition-all group flex items-center gap-4">
                <!-- Category Icon -->
                <div class="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 text-xl
                            bg-slate-900/60 border border-slate-700">
                  {{ getCategoryEmoji(expense.category) }}
                </div>

                <!-- Details -->
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-semibold text-slate-100 truncate">{{ expense.title }}</p>
                  <div class="flex items-center gap-2 mt-0.5">
                    <span class="text-xs text-slate-500">{{ expense.date | date: 'MMM d, y' }}</span>
                    <span class="w-1 h-1 rounded-full bg-slate-600"></span>
                    <span class="text-xs text-slate-500">{{ expense.category }}</span>
                    @if (expense.note) {
                      <span class="w-1 h-1 rounded-full bg-slate-600"></span>
                      <span class="text-xs text-slate-500 truncate max-w-32">{{ expense.note }}</span>
                    }
                  </div>
                </div>

                <!-- Amount -->
                <div class="text-right flex-shrink-0">
                  <p class="text-base font-bold"
                     [class]="expense.type === 'income' ? 'text-emerald-400' : 'text-rose-400'">
                    {{ expense.type === 'income' ? '+' : '-' }}{{ expense.amount | currency }}
                  </p>
                  <span class="text-[10px] px-2 py-0.5 rounded-full"
                        [class]="expense.type === 'income'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-rose-500/15 text-rose-400'">
                    {{ expense.type }}
                  </span>
                </div>

                <!-- Actions (visible on hover) -->
                <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                  <button
                    (click)="openModal(expense)"
                    class="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-sky-500/20 text-slate-500 hover:text-sky-400 transition-all text-sm"
                    title="Edit"
                  >✏️</button>
                  <button
                    (click)="deleteExpense(expense)"
                    class="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-rose-500/20 text-slate-500 hover:text-rose-400 transition-all text-sm"
                    title="Delete"
                  >🗑️</button>
                </div>
              </div>
            }
          </div>

          <!-- Pagination -->
          @if (pagination().pages > 1) {
            <div class="flex items-center justify-center gap-2 mt-6">
              <button
                [disabled]="pagination().page === 1"
                (click)="goToPage(pagination().page - 1)"
                class="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-400
                       hover:border-slate-500 hover:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed
                       text-sm transition-all"
              >← Prev</button>
              <span class="text-sm text-slate-400 px-2">
                Page {{ pagination().page }} of {{ pagination().pages }}
              </span>
              <button
                [disabled]="pagination().page === pagination().pages"
                (click)="goToPage(pagination().page + 1)"
                class="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-400
                       hover:border-slate-500 hover:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed
                       text-sm transition-all"
              >Next →</button>
            </div>
          }
        }
      </main>
    </div>

    <!-- Modal -->
    @if (showModal()) {
      <app-expense-modal
        [editExpense]="selectedExpense()"
        (close)="closeModal()"
        (saved)="onSaved()"
      />
    }
  `,
})
export class ExpenseListComponent implements OnInit {
  expenses = this.expenseService.sortedExpenses;
  isLoading = this.expenseService.isLoading;
  pagination = this.expenseService.pagination;

  showModal = signal(false);
  selectedExpense = signal<Expense | null>(null);

  activeCategory = signal('');
  activeType = signal('');
  startDate = signal('');
  endDate = signal('');

  categories: ExpenseCategory[] = [
    'Food & Dining', 'Transport', 'Utilities', 'Entertainment',
    'Shopping', 'Healthcare', 'Education', 'Travel', 'Income', 'Other',
  ];

  constructor(private expenseService: ExpenseService) {}

  ngOnInit() {
    this.expenseService.loadExpenses().subscribe();
  }

  getCategoryEmoji(cat: string): string {
    return CATEGORY_EMOJIS[cat] ?? '📌';
  }

  openModal(expense: Expense | null = null) {
    this.selectedExpense.set(expense);
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
    this.selectedExpense.set(null);
  }

  onSaved() {
    this.expenseService.loadExpenses().subscribe();
  }

  deleteExpense(expense: Expense) {
    if (!confirm(`Delete "${expense.title}"?`)) return;
    this.expenseService.deleteExpense(expense._id).subscribe();
  }

  onCategoryChange(e: Event) {
    this.activeCategory.set((e.target as HTMLSelectElement).value);
    this.applyFilters();
  }

  onTypeChange(e: Event) {
    this.activeType.set((e.target as HTMLSelectElement).value);
    this.applyFilters();
  }

  onStartDateChange(e: Event) {
    this.startDate.set((e.target as HTMLInputElement).value);
    this.applyFilters();
  }

  onEndDateChange(e: Event) {
    this.endDate.set((e.target as HTMLInputElement).value);
    this.applyFilters();
  }

  applyFilters() {
    this.expenseService.loadExpenses({
      category: this.activeCategory() || undefined,
      type: this.activeType() || undefined,
      startDate: this.startDate() || undefined,
      endDate: this.endDate() || undefined,
    }).subscribe();
  }

  clearFilters() {
    this.activeCategory.set('');
    this.activeType.set('');
    this.startDate.set('');
    this.endDate.set('');
    this.expenseService.loadExpenses({}).subscribe();
  }

  goToPage(page: number) {
    this.expenseService.loadExpenses({ page }).subscribe();
  }
}
