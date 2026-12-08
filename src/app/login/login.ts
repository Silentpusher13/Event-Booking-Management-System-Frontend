import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { ApiService } from '../core/api.service';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-shell">
      <aside class="auth-art">
        <a class="brand text-white" routerLink="/home" style="display:inline-flex;align-items:center;gap:.6rem;font-weight:800;font-size:1.3rem">
          <span class="brand-mark"><i class="bi bi-ticket-perforated-fill"></i></span>
          EventHub
        </a>

        <div>
          <span class="badge bg-light text-dark mb-3">Smart ticketing</span>
          <h2>Every seat allocated.<br />Every refund accountable.</h2>
          <p class="text-white-50 mt-3" style="max-width: 42ch">
            Reserve seats with a 15-minute hold, join the intelligent waiting list when an event is
            sold out, and track every cancellation through a transparent, tiered policy.
          </p>

          <div class="row g-3 mt-4">
            <div class="col-6">
              <div class="feature-mini">
                <i class="bi bi-grid-3x3-gap-fill"></i>
                <div>
                  <strong>Smart allocation</strong>
                  <span>Best contiguous block</span>
                </div>
              </div>
            </div>
            <div class="col-6">
              <div class="feature-mini">
                <i class="bi bi-hourglass-split"></i>
                <div>
                  <strong>Waitlist</strong>
                  <span>Automatic offers</span>
                </div>
              </div>
            </div>
            <div class="col-6">
              <div class="feature-mini">
                <i class="bi bi-shield-check"></i>
                <div>
                  <strong>Signed QR</strong>
                  <span>No duplicate entry</span>
                </div>
              </div>
            </div>
            <div class="col-6">
              <div class="feature-mini">
                <i class="bi bi-arrow-counterclockwise"></i>
                <div>
                  <strong>Refund tiers</strong>
                  <span>Policy enforced</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="text-white-50 small">A full-stack event booking management system.</div>
      </aside>

      <main class="auth-panel">
        <div class="auth-card">
          <a routerLink="/home" class="text-decoration-none text-muted small d-inline-flex align-items-center gap-1 mb-4">
            <i class="bi bi-arrow-left"></i> Back to storefront
          </a>

          <h2 class="fw-bold mb-1">Welcome back</h2>
          <p class="text-muted mb-4">Sign in to manage your tickets, waiting list or events.</p>

          @if (sessionExpired) {
            <div class="alert alert-warning py-2 small">Your session expired. Please sign in again.</div>
          }

          @if (error) {
            <div class="alert alert-danger py-2 small">{{ error }}</div>
          }

          <form (ngSubmit)="submit()" #form="ngForm">
            <div class="mb-3">
              <label class="form-label">Email address</label>
              <div class="input-group">
                <span class="input-group-text bg-white"><i class="bi bi-envelope"></i></span>
                <input
                  type="email"
                  class="form-control"
                  name="email"
                  [(ngModel)]="email"
                  required
                  autocomplete="username"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label">Password</label>
              <div class="input-group">
                <span class="input-group-text bg-white"><i class="bi bi-lock"></i></span>
                <input
                  [type]="showPassword ? 'text' : 'password'"
                  class="form-control"
                  name="password"
                  [(ngModel)]="password"
                  required
                  autocomplete="current-password"
                  placeholder="Your password"
                />
                <button class="btn btn-outline-secondary" type="button" (click)="showPassword = !showPassword">
                  <i class="bi" [class.bi-eye]="!showPassword" [class.bi-eye-slash]="showPassword"></i>
                </button>
              </div>
            </div>

            <button class="btn btn-primary btn-lg w-100 mt-2" [disabled]="loading">
              <span *ngIf="!loading">Sign in</span>
              <span *ngIf="loading"><span class="spinner-border spinner-border-sm me-2"></span>Signing in…</span>
            </button>
          </form>

          <p class="text-center text-muted small mt-3 mb-4">
            New to EventHub?
            <a routerLink="/registration" class="fw-semibold">Create an account</a>
          </p>

          <div class="surface-flat p-3">
            <div class="fw-semibold small mb-2"><i class="bi bi-stars text-brand me-1"></i> Demo accounts</div>
            <div class="d-grid gap-2">
              @for (account of demoAccounts; track account.email) {
                <button class="credential-chip text-start" type="button" (click)="fill(account)">
                  <strong>{{ account.label }}</strong> · {{ account.email }} / {{ account.password }}
                </button>
              }
            </div>
            <div class="text-muted mt-2" style="font-size:0.72rem">
              Click a demo account to fill the form. Seeded data is rebuilt on a fresh database.
            </div>
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [
    `
      .brand-mark {
        width: 34px;
        height: 34px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.16);
        display: inline-grid;
        place-items: center;
        font-size: 0.95rem;
      }
      .feature-mini {
        display: flex;
        gap: 0.6rem;
        align-items: flex-start;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 13px;
        padding: 0.7rem;
        font-size: 0.8rem;
      }
      .feature-mini i {
        font-size: 1.1rem;
        color: #fbbf24;
      }
      .feature-mini strong {
        display: block;
        color: #fff;
      }
      .feature-mini span {
        color: rgba(255, 255, 255, 0.6);
        font-size: 0.72rem;
      }
    `,
  ],
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);
  private toast = inject(ToastService);

  email = '';
  password = '';
  showPassword = false;
  loading = false;
  error = '';
  sessionExpired = this.route.snapshot.queryParamMap.has('expired');

  readonly demoAccounts = [
    { label: 'Customer', email: 'customer@eventhub.test', password: 'Customer@123' },
    { label: 'Organizer', email: 'organizer@eventhub.test', password: 'Organizer@123' },
    { label: 'Administrator', email: 'admin@eventhub.test', password: 'Admin@123' },
  ];

  fill(account: { email: string; password: string }) {
    this.email = account.email;
    this.password = account.password;
  }

  submit() {
    if (!this.email || !this.password) {
      this.error = 'Email and password are required.';
      return;
    }
    this.loading = true;
    this.error = '';

    this.auth.login(this.email.trim(), this.password).subscribe({
      next: (result) => {
        this.loading = false;
        this.toast.success(`Welcome back, ${result.user.fullName.split(' ')[0]}!`);
        const role = result.user.role.toLowerCase();
        if (role === 'admin') this.router.navigate(['/admin/dashboard']);
        else if (role === 'organizer') this.router.navigate(['/organizer/dashboard']);
        else this.router.navigate(['/home']);
      },
      error: (error) => {
        this.loading = false;
        this.error = this.api.errorMessage(error);
      },
    });
  }
}
