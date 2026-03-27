import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

function passwordMatchValidator(control: AbstractControl) {
  const password = control.get('password')?.value;
  const confirm = control.get('confirmPassword')?.value;
  return password === confirm ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div class="absolute inset-0 overflow-hidden pointer-events-none">
        <div class="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/8 rounded-full blur-3xl"></div>
      </div>

      <div class="w-full max-w-md relative">
        <div class="text-center mb-8">
          <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-sky-500/20 border border-sky-500/30 mb-4">
            <span class="text-2xl">⚡</span>
          </div>
          <h1 class="text-3xl font-bold text-slate-50 tracking-tight">ZenExpense</h1>
          <p class="text-slate-400 mt-1 text-sm">Your financial calm starts here.</p>
        </div>

        <div class="bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-2xl p-8">
          <h2 class="text-xl font-semibold text-slate-100 mb-6">Create your account</h2>

          @if (errorMessage()) {
            <div class="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-sm">
              {{ errorMessage() }}
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-300 mb-1.5">Full Name</label>
              <input
                type="text"
                formControlName="name"
                placeholder="Jane Doe"
                class="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-600 rounded-xl text-slate-100
                       placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500
                       transition-colors text-sm"
              />
              @if (form.get('name')?.invalid && form.get('name')?.touched) {
                <p class="mt-1 text-xs text-rose-400">Name must be at least 2 characters.</p>
              }
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
              <input
                type="email"
                formControlName="email"
                placeholder="you@example.com"
                class="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-600 rounded-xl text-slate-100
                       placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500
                       transition-colors text-sm"
              />
              @if (form.get('email')?.invalid && form.get('email')?.touched) {
                <p class="mt-1 text-xs text-rose-400">Please enter a valid email.</p>
              }
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
              <input
                type="password"
                formControlName="password"
                placeholder="Min. 6 characters"
                class="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-600 rounded-xl text-slate-100
                       placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500
                       transition-colors text-sm"
              />
              @if (form.get('password')?.invalid && form.get('password')?.touched) {
                <p class="mt-1 text-xs text-rose-400">Password must be at least 6 characters.</p>
              }
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-300 mb-1.5">Confirm Password</label>
              <input
                type="password"
                formControlName="confirmPassword"
                placeholder="Repeat password"
                class="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-600 rounded-xl text-slate-100
                       placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500
                       transition-colors text-sm"
              />
              @if (form.errors?.['passwordMismatch'] && form.get('confirmPassword')?.touched) {
                <p class="mt-1 text-xs text-rose-400">Passwords do not match.</p>
              }
            </div>

            <button
              type="submit"
              [disabled]="form.invalid || isLoading()"
              class="w-full py-2.5 bg-sky-500 hover:bg-sky-400 disabled:opacity-50 disabled:cursor-not-allowed
                     transition-all rounded-xl text-white font-semibold text-sm shadow-lg shadow-sky-500/20
                     flex items-center justify-center gap-2 mt-2"
            >
              @if (isLoading()) {
                <span class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              }
              {{ isLoading() ? 'Creating account...' : 'Create account' }}
            </button>
          </form>

          <p class="text-center text-sm text-slate-400 mt-6">
            Already have an account?
            <a routerLink="/login" class="text-sky-400 hover:text-sky-300 font-medium transition-colors">
              Sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  `,
})
export class SignupComponent {
  errorMessage = signal('');
  isLoading = this.authService.isLoading;

  form = this.fb.group(
    {
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: passwordMatchValidator }
  );

  constructor(private fb: FormBuilder, private authService: AuthService) {}

  onSubmit() {
    if (this.form.invalid) return;
    this.errorMessage.set('');
    const { name, email, password } = this.form.value;

    this.authService.signup({ name: name!, email: email!, password: password! }).subscribe({
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Signup failed. Please try again.');
      },
    });
  }
}
