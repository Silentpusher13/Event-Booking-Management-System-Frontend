import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-org-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="org-shell">
      <aside class="side-nav" [class.open]="menuOpen">
        <a class="side-brand" routerLink="/organizer/dashboard">
          <span class="logo"><i class="bi bi-ticket-perforated-fill"></i></span>
          <span>EventHub<span class="opacity-50 fw-normal" style="font-size:.72rem;display:block;letter-spacing:.14em">ORGANIZER</span></span>
        </a>

        <nav class="nav flex-column gap-1">
          @for (link of links; track link.path) {
            <a class="nav-link" [routerLink]="link.path" routerLinkActive="active" (click)="menuOpen = false">
              <i class="bi" [class]="link.icon"></i> {{ link.label }}
            </a>
          }
        </nav>

        <div class="side-foot">
          <a class="nav-link" routerLink="/home"><i class="bi bi-shop"></i> Storefront</a>
          <a class="nav-link" routerLink="/profile"><i class="bi bi-person"></i> My profile</a>
          <button class="nav-link border-0 bg-transparent w-100 text-start" (click)="logout()">
            <i class="bi bi-box-arrow-right"></i> Sign out
          </button>
        </div>
      </aside>

      <div class="main-panel">
        <header class="top-bar">
          <div class="d-flex align-items-center gap-3">
            <button class="btn btn-sm btn-outline-secondary d-lg-none" (click)="menuOpen = !menuOpen">
              <i class="bi bi-list"></i>
            </button>
            <div>
              <div class="fw-bold">{{ pageTitle }}</div>
              <div class="muted" style="font-size:.75rem">{{ auth.user()?.organizationName || auth.user()?.fullName }}</div>
            </div>
          </div>
          <div class="d-flex align-items-center gap-2">
            @if (auth.isAdmin()) {
              <a class="btn btn-sm btn-outline-primary" routerLink="/admin/dashboard"><i class="bi bi-shield-lock me-1"></i>Admin</a>
            }
            <span class="badge badge-soft d-none d-md-inline">{{ today | date: 'EEE, dd MMM' }}</span>
            <span class="avatar">{{ initials }}</span>
          </div>
        </header>

        <main class="content-pad">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
})
export class OrgShell {
  readonly auth = inject(AuthService);
  private router = inject(Router);
  menuOpen = false;
  today = new Date();
  pageTitle = 'Organizer dashboard';

  readonly links = [
    { path: '/organizer/dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
    { path: '/organizer/events', label: 'Events', icon: 'bi-calendar2-week' },
    { path: '/organizer/bookings', label: 'Bookings & seats', icon: 'bi-ticket-perforated' },
    { path: '/organizer/waitlist', label: 'Waiting list', icon: 'bi-hourglass-split' },
    { path: '/organizer/refunds', label: 'Cancellations & refunds', icon: 'bi-arrow-counterclockwise' },
    { path: '/organizer/communications', label: 'Communications', icon: 'bi-megaphone' },
    { path: '/organizer/checkin', label: 'Event-day check-in', icon: 'bi-qr-code-scan' },
    { path: '/organizer/reports', label: 'Analytics & reports', icon: 'bi-graph-up-arrow' },
  ];

  get initials(): string {
    return (this.auth.user()?.fullName ?? '?')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('');
  }

  constructor() {
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe((event: any) => {
      const url: string = event.urlAfterRedirects ?? '';
      const match = this.links.find((l) => url.startsWith(l.path));
      this.pageTitle = match?.label ?? 'Organizer dashboard';
    });
  }

  logout() {
    this.auth.logout();
  }
}
