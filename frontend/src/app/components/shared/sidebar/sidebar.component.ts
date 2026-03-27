import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterLinkActive],
  template: `
    <aside
      class="fixed top-0 left-0 h-screen w-64 z-40
             bg-slate-900/80 backdrop-blur-xl border-r border-slate-700/50
             flex flex-col">

      <!-- Logo -->
      <div class="px-6 py-6 border-b border-slate-700/50">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-500/30 flex items-center justify-center">
            <span class="text-lg">⚡</span>
          </div>
          <div>
            <p class="font-bold text-slate-50 text-base leading-none">ZenExpense</p>
            <p class="text-xs text-slate-500 mt-0.5">Personal Finance</p>
          </div>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 px-3 py-4 space-y-1">
        <a
          routerLink="/dashboard"
          routerLinkActive="bg-sky-500/15 text-sky-400 border-sky-500/30"
          [routerLinkActiveOptions]="{ exact: true }"
          class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400
                 hover:bg-slate-800 hover:text-slate-200 transition-all border border-transparent
                 text-sm font-medium group"
        >
          <span class="text-base w-5 text-center group-[.active]:scale-110 transition-transform">🏠</span>
          Dashboard
        </a>

        <a
          routerLink="/expenses"
          routerLinkActive="bg-sky-500/15 text-sky-400 border-sky-500/30"
          class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400
                 hover:bg-slate-800 hover:text-slate-200 transition-all border border-transparent
                 text-sm font-medium group"
        >
          <span class="text-base w-5 text-center">📋</span>
          Transactions
        </a>
      </nav>

      <!-- User Profile -->
      <div class="px-3 py-4 border-t border-slate-700/50">
        <div class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-800 transition-all cursor-pointer">
          <div class="w-8 h-8 rounded-full bg-sky-500/30 border border-sky-500/40 flex items-center justify-center flex-shrink-0">
            <span class="text-sm font-bold text-sky-400">
              {{ authService.userName().charAt(0).toUpperCase() }}
            </span>
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-slate-200 truncate">{{ authService.userName() }}</p>
            <p class="text-xs text-slate-500 truncate">Free Plan</p>
          </div>
        </div>

        <button
          (click)="authService.logout()"
          class="w-full mt-2 flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400
                 hover:bg-rose-500/10 hover:text-rose-400 transition-all text-sm font-medium"
        >
          <span class="text-base w-5 text-center">🚪</span>
          Sign out
        </button>
      </div>
    </aside>
  `,
})
export class SidebarComponent {
  constructor(public authService: AuthService) {}
}
