import { Injectable, signal, computed } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export type ExpenseType = 'expense' | 'income';

export type ExpenseCategory =
  | 'Food & Dining'
  | 'Transport'
  | 'Utilities'
  | 'Entertainment'
  | 'Shopping'
  | 'Healthcare'
  | 'Education'
  | 'Travel'
  | 'Income'
  | 'Other';

export interface Expense {
  _id: string;
  userId: string;
  title: string;
  amount: number;
  type: ExpenseType;
  category: ExpenseCategory;
  date: string;
  note?: string;
  tags?: string[];
  createdAt: string;
}

export interface ExpenseSummary {
  monthlyIncome: number;
  monthlyExpenses: number;
  balance: number;
  categoryBreakdown: { _id: string; total: number; count: number }[];
  month: string;
}

export interface ExpenseFilters {
  category?: string;
  type?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export const CATEGORY_META: Record<
  ExpenseCategory,
  { icon: string; color: string; bg: string }
> = {
  'Food & Dining': { icon: 'utensils', color: 'text-orange-400', bg: 'bg-orange-400/10' },
  Transport: { icon: 'car', color: 'text-blue-400', bg: 'bg-blue-400/10' },
  Utilities: { icon: 'zap', color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
  Entertainment: { icon: 'film', color: 'text-purple-400', bg: 'bg-purple-400/10' },
  Shopping: { icon: 'shopping-bag', color: 'text-pink-400', bg: 'bg-pink-400/10' },
  Healthcare: { icon: 'heart-pulse', color: 'text-red-400', bg: 'bg-red-400/10' },
  Education: { icon: 'book-open', color: 'text-teal-400', bg: 'bg-teal-400/10' },
  Travel: { icon: 'plane', color: 'text-sky-400', bg: 'bg-sky-400/10' },
  Income: { icon: 'trending-up', color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  Other: { icon: 'circle-dot', color: 'text-slate-400', bg: 'bg-slate-400/10' },
};

@Injectable({ providedIn: 'root' })
export class ExpenseService {
  private readonly apiUrl = `${environment.apiUrl}/expenses`;

  // ── Signals ────────────────────────────────────────────────────────────────
  private _expenses = signal<Expense[]>([]);
  private _summary = signal<ExpenseSummary | null>(null);
  private _isLoading = signal(false);
  private _filters = signal<ExpenseFilters>({});
  private _pagination = signal({ total: 0, page: 1, pages: 1, limit: 20 });

  // Public readonly signals
  readonly expenses = this._expenses.asReadonly();
  readonly summary = this._summary.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly filters = this._filters.asReadonly();
  readonly pagination = this._pagination.asReadonly();

  // Derived: sorted expenses (newest first)
  readonly sortedExpenses = computed(() =>
    [...this._expenses()].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    )
  );

  constructor(private http: HttpClient) {}

  // ── API Methods ────────────────────────────────────────────────────────────
  loadExpenses(filters?: ExpenseFilters) {
    if (filters) this._filters.set(filters);
    this._isLoading.set(true);

    let params = new HttpParams();
    const f = this._filters();
    if (f.category) params = params.set('category', f.category);
    if (f.type) params = params.set('type', f.type);
    if (f.startDate) params = params.set('startDate', f.startDate);
    if (f.endDate) params = params.set('endDate', f.endDate);
    if (f.page) params = params.set('page', f.page.toString());
    if (f.limit) params = params.set('limit', f.limit.toString());

    return this.http
      .get<{ expenses: Expense[]; pagination: any }>(this.apiUrl, { params })
      .pipe(
        tap(({ expenses, pagination }) => {
          this._expenses.set(expenses);
          this._pagination.set(pagination);
          this._isLoading.set(false);
        })
      );
  }

  loadSummary() {
    return this.http
      .get<ExpenseSummary>(`${this.apiUrl}/summary`)
      .pipe(tap((summary) => this._summary.set(summary)));
  }

  createExpense(data: Omit<Expense, '_id' | 'userId' | 'createdAt'>) {
    return this.http.post<{ expense: Expense }>(this.apiUrl, data).pipe(
      tap(({ expense }) => {
        this._expenses.update((list) => [expense, ...list]);
        // Refresh summary after adding
        this.loadSummary().subscribe();
      })
    );
  }

  updateExpense(id: string, data: Partial<Expense>) {
    return this.http.put<{ expense: Expense }>(`${this.apiUrl}/${id}`, data).pipe(
      tap(({ expense }) => {
        this._expenses.update((list) =>
          list.map((e) => (e._id === id ? expense : e))
        );
        this.loadSummary().subscribe();
      })
    );
  }

  deleteExpense(id: string) {
    return this.http.delete(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        this._expenses.update((list) => list.filter((e) => e._id !== id));
        this.loadSummary().subscribe();
      })
    );
  }

  setFilters(filters: ExpenseFilters) {
    this._filters.set(filters);
    this.loadExpenses().subscribe();
  }

  clearFilters() {
    this._filters.set({});
    this.loadExpenses().subscribe();
  }
}
