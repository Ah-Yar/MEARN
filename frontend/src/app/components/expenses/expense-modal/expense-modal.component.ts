import { Component, EventEmitter, Input, OnInit, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ExpenseService, Expense, ExpenseCategory } from '../../../services/expense.service';

const CATEGORIES: ExpenseCategory[] = [
  'Food & Dining', 'Transport', 'Utilities', 'Entertainment',
  'Shopping', 'Healthcare', 'Education', 'Travel', 'Income', 'Other',
];

const CATEGORY_EMOJIS: Record<string, string> = {
  'Food & Dining': '🍔', 'Transport': '🚗', 'Utilities': '⚡',
  'Entertainment': '🎬', 'Shopping': '🛍️', 'Healthcare': '❤️‍🩹',
  'Education': '📚', 'Travel': '✈️', 'Income': '💰', 'Other': '📌',
};

@Component({
  selector: 'app-expense-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <!-- Backdrop -->
    <div
      class="fixed inset-0 z-50 flex items-center justify-center p-4"
      (click)="onBackdropClick($event)"
    >
      <div class="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"></div>

      <!-- Modal -->
      <div
        class="relative w-full max-w-md bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl
               animate-in fade-in zoom-in-95 duration-200"
        (click)="$event.stopPropagation()"
      >
        <!-- Header -->
        <div class="flex items-center justify-between p-6 border-b border-slate-700">
          <h2 class="text-lg font-semibold text-slate-100">
            {{ editExpense ? 'Edit Transaction' : 'Add Transaction' }}
          </h2>
          <button
            (click)="close.emit()"
            class="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-all"
          >
            ✕
          </button>
        </div>

        <!-- Body -->
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="p-6 space-y-4">
          @if (errorMessage()) {
            <div class="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-sm">
              {{ errorMessage() }}
            </div>
          }

          <!-- Type Toggle -->
          <div class="flex bg-slate-900/60 rounded-xl p-1 gap-1">
            <button
              type="button"
              (click)="form.get('type')?.setValue('expense')"
              [class]="form.get('type')?.value === 'expense'
                ? 'flex-1 py-2 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30 font-medium text-sm transition-all'
                : 'flex-1 py-2 rounded-lg text-slate-400 font-medium text-sm hover:text-slate-200 transition-all'"
            >
              📉 Expense
            </button>
            <button
              type="button"
              (click)="form.get('type')?.setValue('income')"
              [class]="form.get('type')?.value === 'income'
                ? 'flex-1 py-2 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-medium text-sm transition-all'
                : 'flex-1 py-2 rounded-lg text-slate-400 font-medium text-sm hover:text-slate-200 transition-all'"
            >
              📈 Income
            </button>
          </div>

          <!-- Title -->
          <div>
            <label class="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Title</label>
            <input
              type="text"
              formControlName="title"
              placeholder="e.g. Grocery run, Salary..."
              class="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-600 rounded-xl text-slate-100
                     placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500
                     transition-colors text-sm"
            />
            @if (form.get('title')?.invalid && form.get('title')?.touched) {
              <p class="mt-1 text-xs text-rose-400">Title is required.</p>
            }
          </div>

          <!-- Amount + Date Row -->
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Amount</label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">$</span>
                <input
                  type="number"
                  formControlName="amount"
                  placeholder="0.00"
                  min="0.01"
                  step="0.01"
                  class="w-full pl-7 pr-4 py-2.5 bg-slate-900/60 border border-slate-600 rounded-xl text-slate-100
                         placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500
                         transition-colors text-sm"
                />
              </div>
              @if (form.get('amount')?.invalid && form.get('amount')?.touched) {
                <p class="mt-1 text-xs text-rose-400">Valid amount required.</p>
              }
            </div>

            <div>
              <label class="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Date</label>
              <input
                type="date"
                formControlName="date"
                class="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-600 rounded-xl text-slate-100
                       focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500
                       transition-colors text-sm [color-scheme:dark]"
              />
            </div>
          </div>

          <!-- Category -->
          <div>
            <label class="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Category</label>
            <div class="grid grid-cols-5 gap-2">
              @for (cat of categories; track cat) {
                <button
                  type="button"
                  (click)="form.get('category')?.setValue(cat)"
                  [title]="cat"
                  [class]="form.get('category')?.value === cat
                    ? 'flex flex-col items-center gap-1 p-2 rounded-xl bg-sky-500/20 border border-sky-500/40 transition-all'
                    : 'flex flex-col items-center gap-1 p-2 rounded-xl bg-slate-900/40 border border-slate-700 hover:border-slate-500 transition-all'"
                >
                  <span class="text-xl">{{ getCategoryEmoji(cat) }}</span>
                  <span class="text-[9px] text-slate-400 text-center leading-tight truncate w-full">
                    {{ cat.split(' ')[0] }}
                  </span>
                </button>
              }
            </div>
            @if (form.get('category')?.invalid && form.get('category')?.touched) {
              <p class="mt-1 text-xs text-rose-400">Please select a category.</p>
            }
          </div>

          <!-- Note -->
          <div>
            <label class="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Note (optional)</label>
            <textarea
              formControlName="note"
              rows="2"
              placeholder="Any additional details..."
              class="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-600 rounded-xl text-slate-100
                     placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500
                     transition-colors text-sm resize-none"
            ></textarea>
          </div>

          <!-- Actions -->
          <div class="flex gap-3 pt-2">
            <button
              type="button"
              (click)="close.emit()"
              class="flex-1 py-2.5 bg-slate-700 hover:bg-slate-600 rounded-xl text-slate-200 font-medium text-sm transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              [disabled]="form.invalid || isSaving()"
              class="flex-1 py-2.5 bg-sky-500 hover:bg-sky-400 disabled:opacity-50
                     rounded-xl text-white font-semibold text-sm transition-all shadow-lg shadow-sky-500/20
                     flex items-center justify-center gap-2"
            >
              @if (isSaving()) {
                <span class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              }
              {{ isSaving() ? 'Saving...' : (editExpense ? 'Save Changes' : 'Add Transaction') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class ExpenseModalComponent implements OnInit {
  @Input() editExpense: Expense | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();

  categories = CATEGORIES;
  isSaving = signal(false);
  errorMessage = signal('');

  form = this.fb.group({
    type: ['expense', Validators.required],
    title: ['', [Validators.required, Validators.maxLength(100)]],
    amount: [null as number | null, [Validators.required, Validators.min(0.01)]],
    category: ['', Validators.required],
    date: [new Date().toISOString().split('T')[0], Validators.required],
    note: [''],
  });

  constructor(private fb: FormBuilder, private expenseService: ExpenseService) {}

  ngOnInit() {
    if (this.editExpense) {
      this.form.patchValue({
        ...this.editExpense,
        date: new Date(this.editExpense.date).toISOString().split('T')[0],
      });
    }
  }

  getCategoryEmoji(cat: string): string {
    return CATEGORY_EMOJIS[cat] ?? '📌';
  }

  onBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget) this.close.emit();
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set('');

    const payload = this.form.value as any;

    const request$ = this.editExpense
      ? this.expenseService.updateExpense(this.editExpense._id, payload)
      : this.expenseService.createExpense(payload);

    request$.subscribe({
      next: () => {
        this.isSaving.set(false);
        this.saved.emit();
        this.close.emit();
      },
      error: (err) => {
        this.isSaving.set(false);
        this.errorMessage.set(err.error?.message || 'Failed to save. Please try again.');
      },
    });
  }
}
