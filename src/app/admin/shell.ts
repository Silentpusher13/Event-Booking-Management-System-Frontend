import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="admin-shell">
      <aside class="side-nav">
        <a class="side-brand" routerLink="/admin/dashboard">
          <span class="logo"><i class="bi bi-shield-lock-fill"></i></span>
          <span>EventHub<span class="opacity-50 fw-normal" style="font-size:.72rem;display:block;letter-spacing:.14em">ADMIN</span></span>
        </a>

        <nav class="nav flex-column gap-1">
          <a class="nav-link" routerLink="/admin/dashboard" routerLinkActive="active"><i class="bi bi-speedometer2"></i>Dashboard</a>
          <a class="nav-link" routerLink="/admin/users" routerLinkActive="active"><i class="bi bi-people"></i>Users & roles</a>
          <a class="nav-link" routerLink="/admin/events" routerLinkActive="active"><i class="bi bi-calendar2-week"></i>Events</a>
          <a class="nav-link" routerLink="/organizer/dashboard"><i class="bi bi-megaphone"></i>Organizer console</a>
          <a class="nav-link" routerLink="/home"><i class="bi bi-shop"></i>Storefront</a>
        </nav>

        <div class="side-foot">
          <a class="nav-link" routerLink="/profile"><i class="bi bi-person"></i>My profile</a>
          <button class="nav-link border-0 bg-transparent w-100 text-start" (click)="logout()">
            <i class="bi bi-box-arrow-right"></i> Sign out
          </button>
        </div>
      </aside>

      <div class="main-panel">
        <header class="top-bar">
          <div>
            <div class="fw-bold">{{ title }}</div>
            <div class="muted" style="font-size:.75rem">Administrator workspace</div>
          </div>
          <div class="d-flex align-items-center gap-2">
            <span class="badge badge-soft d-none d-md-inline">{{ today | date: 'EEE, dd MMM yyyy' }}</span>
            <span class="avatar">{{ initials }}</span>
          </div>
        </header>
        <main class="content-pad"><router-outlet></router-outlet></main>
      </div>
    </div>
  `,
})
export class AdminShell {
  readonly auth = inject(AuthService);
  private router = inject(Router);
  title = 'Administration';
  today = new Date();

  get initials(): string {
    return (this.auth.user()?.fullName ?? 'A')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('');
  }

  constructor() {
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe((event: any) => {
      const url: string = event.urlAfterRedirects ?? '';
      this.title = url.includes('/users')
        ? 'Users & roles'
        : url.includes('/events')
          ? 'Event administration'
          : 'System dashboard';
    });
  }

  logout() {
    this.auth.logout();
  }
}
