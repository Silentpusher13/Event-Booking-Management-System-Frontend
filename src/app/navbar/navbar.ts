import { CommonModule } from '@angular/common';
import { Component, HostListener, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="store-header">
      <div class="container d-flex align-items-center justify-content-between gap-3 py-3">
        <a class="brand" routerLink="/home">
          <span class="brand-mark"><i class="bi bi-ticket-perforated-fill"></i></span>
          <span>Event<span class="text-brand">Hub</span></span>
        </a>

        <nav class="d-none d-lg-flex align-items-center gap-1">
          <a class="top-link" routerLink="/home" routerLinkActive="active">Home</a>
          <a class="top-link" routerLink="/events" routerLinkActive="active">Events</a>
          @if (auth.isLoggedIn()) {
            <a class="top-link" routerLink="/my-tickets" routerLinkActive="active">My tickets</a>
            <a class="top-link" routerLink="/my-waitlist" routerLinkActive="active">Waitlist</a>
            <a class="top-link" routerLink="/support" routerLinkActive="active">Support</a>
          }
          <a class="top-link" routerLink="/about" routerLinkActive="active">About</a>
        </nav>

        <div class="d-flex align-items-center gap-2">
          @if (!auth.isLoggedIn()) {
            <a class="btn btn-sm btn-link text-dark fw-semibold d-none d-sm-inline" routerLink="/login">Sign in</a>
            <a class="btn btn-primary btn-sm px-3" routerLink="/registration">Get started</a>
          } @else {
            <a
              class="btn btn-sm btn-outline-primary d-none d-md-inline-flex align-items-center gap-1"
              [routerLink]="auth.isAdmin() ? '/admin/dashboard' : auth.isOrganizer() ? '/organizer/dashboard' : '/my-tickets'"
            >
              <i class="bi" [class.bi-speedometer2]="auth.isOrganizer() || auth.isAdmin()" [class.bi-ticket-perforated]="!auth.isOrganizer() && !auth.isAdmin()"></i>
              {{ auth.isAdmin() ? 'Admin' : auth.isOrganizer() ? 'Organizer' : 'Tickets' }}
            </a>

            <div class="position-relative">
              <button class="profile-trigger" type="button" (click)="toggleMenu($event)">
                <span class="avatar">{{ initials() }}</span>
                <span class="d-none d-md-inline text-start">
                  <span class="d-block fw-semibold small">{{ auth.user()?.fullName }}</span>
                  <span class="d-block text-muted" style="font-size: 0.7rem">{{ auth.user()?.role }}</span>
                </span>
                <i class="bi bi-chevron-down small text-muted"></i>
              </button>

              @if (menuOpen) {
                <div class="profile-menu shadow-lg" (click)="menuOpen = false">
                  <a class="menu-item" routerLink="/profile"><i class="bi bi-person"></i> My profile</a>
                  @if (!auth.isOrganizer() && !auth.isAdmin()) {
                    <a class="menu-item" routerLink="/my-tickets"><i class="bi bi-ticket-perforated"></i> My tickets</a>
                    <a class="menu-item" routerLink="/my-waitlist"><i class="bi bi-hourglass-split"></i> Waiting list</a>
                  }
                  @if (auth.isOrganizer() || auth.isAdmin()) {
                    <a class="menu-item" routerLink="/organizer/dashboard"><i class="bi bi-calendar2-week"></i> Organizer console</a>
                  }
                  @if (auth.isAdmin()) {
                    <a class="menu-item" routerLink="/admin/dashboard"><i class="bi bi-shield-lock"></i> Administration</a>
                  }
                  <a class="menu-item" routerLink="/notifications"><i class="bi bi-bell"></i> Notifications</a>
                  <a class="menu-item" routerLink="/support"><i class="bi bi-chat-dots"></i> Support</a>
                  <hr class="dropdown-divider" />
                  <button class="menu-item danger" type="button" (click)="logout()">
                    <i class="bi bi-box-arrow-right"></i> Sign out
                  </button>
                </div>
              }
            </div>
          }
        </div>
      </div>

      <div class="d-lg-none border-top bg-white">
        <div class="container d-flex gap-3 overflow-auto py-2 small">
          <a class="top-link" routerLink="/home">Home</a>
          <a class="top-link" routerLink="/events">Events</a>
          @if (auth.isLoggedIn()) {
            <a class="top-link" routerLink="/my-tickets">Tickets</a>
            <a class="top-link" routerLink="/my-waitlist">Waitlist</a>
            <a class="top-link" routerLink="/notifications">Alerts</a>
          }
          <a class="top-link" routerLink="/about">About</a>
        </div>
      </div>
    </header>

    <router-outlet></router-outlet>

    <footer class="store-footer">
      <div class="container py-5">
        <div class="row g-4">
          <div class="col-lg-4">
            <a class="brand text-white mb-3" routerLink="/home">
              <span class="brand-mark"><i class="bi bi-ticket-perforated-fill"></i></span>
              <span>Event<span style="color:#a5b4fc">Hub</span></span>
            </a>
            <p class="text-white-50 small mb-3" style="max-width: 34ch">
              A complete event booking platform with smart seat allocation, an intelligent waiting
              list and transparent cancellation policies.
            </p>
            <div class="d-flex gap-3 text-white-50">
              <i class="bi bi-facebook"></i><i class="bi bi-instagram"></i><i class="bi bi-twitter-x"></i>
            </div>
          </div>
          <div class="col-6 col-lg-2">
            <h6 class="text-white fw-bold mb-3">Discover</h6>
            <a class="d-block footer-link" routerLink="/events">All events</a>
            <a class="d-block footer-link" routerLink="/about">How it works</a>
            <a class="d-block footer-link" routerLink="/support">Support</a>
          </div>
          <div class="col-6 col-lg-2">
            <h6 class="text-white fw-bold mb-3">Organizers</h6>
            <a class="d-block footer-link" routerLink="/registration">Become an organizer</a>
            <a class="d-block footer-link" routerLink="/login">Organizer sign in</a>
          </div>
          <div class="col-lg-4">
            <h6 class="text-white fw-bold mb-3">Need a hand?</h6>
            <p class="text-white-50 small mb-2">
              Questions about refunds, seat holds or a postponed event? Our organizers reply inside
              the app.
            </p>
            <a class="btn btn-sm btn-outline-light" routerLink="/support">Contact support</a>
          </div>
        </div>
        <hr class="border-secondary my-4" />
        <div class="d-flex flex-wrap justify-content-between gap-2 text-white-50 small">
          <span>© {{ year }} EventHub. Built as a full-stack event booking management system.</span>
          <span>Demo environment · payments simulated</span>
        </div>
      </div>
    </footer>
  `,
  styles: [
    `
      .store-header {
        position: sticky;
        top: 0;
        z-index: 1020;
        background: rgba(255, 255, 255, 0.92);
        backdrop-filter: blur(10px);
        border-bottom: 1px solid var(--line);
      }
      .brand {
        display: inline-flex;
        align-items: center;
        gap: 0.55rem;
        font-weight: 800;
        font-size: 1.25rem;
        color: var(--ink);
      }
      .brand-mark {
        width: 36px;
        height: 36px;
        border-radius: 11px;
        background: linear-gradient(135deg, var(--brand), #8b5cf6);
        color: #fff;
        display: grid;
        place-items: center;
        font-size: 1rem;
        box-shadow: 0 8px 18px rgba(79, 70, 229, 0.28);
      }
      .top-link {
        color: #4b5563;
        font-weight: 500;
        padding: 0.5rem 0.7rem;
        border-radius: 10px;
        white-space: nowrap;
        font-size: 0.92rem;
      }
      .top-link:hover,
      .top-link.active {
        color: var(--brand);
        background: var(--brand-soft);
      }
      .profile-trigger {
        display: flex;
        align-items: center;
        gap: 0.55rem;
        background: #fff;
        border: 1px solid var(--line);
        border-radius: 999px;
        padding: 0.25rem 0.75rem 0.25rem 0.3rem;
      }
      .profile-menu {
        position: absolute;
        right: 0;
        top: calc(100% + 8px);
        width: 240px;
        background: #fff;
        border: 1px solid var(--line);
        border-radius: 14px;
        padding: 0.45rem;
        z-index: 1050;
      }
      .menu-item {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        width: 100%;
        background: transparent;
        border: 0;
        text-align: left;
        padding: 0.55rem 0.65rem;
        border-radius: 9px;
        color: #374151;
        font-size: 0.88rem;
      }
      .menu-item:hover {
        background: #f5f5ff;
        color: var(--brand);
      }
      .menu-item.danger {
        color: #dc2626;
      }
      .store-footer {
        background: #14142b;
        color: #fff;
        margin-top: 4rem;
      }
      .footer-link {
        color: rgba(255, 255, 255, 0.6);
        font-size: 0.88rem;
        margin-bottom: 0.45rem;
      }
      .footer-link:hover {
        color: #fff;
      }
    `,
  ],
})
export class Navbar {
  readonly auth = inject(AuthService);
  private router = inject(Router);
  menuOpen = false;
  readonly year = new Date().getFullYear();

  initials(): string {
    const name = this.auth.user()?.fullName ?? '?';
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('');
  }

  toggleMenu(event: MouseEvent) {
    event.stopPropagation();
    this.menuOpen = !this.menuOpen;
  }

  @HostListener('document:click')
  closeMenu() {
    this.menuOpen = false;
  }

  logout() {
    this.menuOpen = false;
    this.auth.logout();
  }
}
