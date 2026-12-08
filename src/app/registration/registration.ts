import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { ApiService } from '../core/api.service';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-registration',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-shell">
      <aside class="auth-art">
        <a class="text-white d-inline-flex align-items-center gap-2 fw-bold fs-5" routerLink="/home">
          <span class="brand-mark"><i class="bi bi-ticket-perforated-fill"></i></span> EventHub
        </a>
        <div>
          <span class="badge bg-light text-dark mb-3">Join EventHub</span>
          <h2>Book in seconds.<br />Host with confidence.</h2>
          <p class="text-white-50 mt-3" style="max-width: 44ch">
            Create a customer account to book tickets, or register as an organizer to publish
            events, manage seat inventory, approve cancellations and scan tickets at the gate.
          </p>
          <ul class="text-white-50 small mt-4 ps-3">
            <li class="mb-2">Smart contiguous seat allocation</li>
            <li class="mb-2">15-minute payment hold with automatic release</li>
            <li class="mb-2">Tiered refund policy and organizer approval</li>
            <li class="mb-2">Signed QR tickets with duplicate-scan protection</li>
          </ul>
        </div>
        <div class="text-white-50 small">No payment is taken — this is a demo environment.</div>
      </aside>

      <main class="auth-panel">
        <div class="auth-card">
          <a routerLink="/home" class="text-decoration-none text-muted small d-inline-flex align-items-center gap-1 mb-4">
            <i class="bi bi-arrow-left"></i> Back to storefront
          </a>

          <h2 class="fw-bold mb-1">Create your account</h2>
          <p class="text-muted mb-4">It takes less than a minute.</p>

          @if (error) {
            <div class="alert alert-danger py-2 small">{{ error }}</div>
          }

          <div class="role-toggle mb-4">
            <button type="button" [class.active]="role === 'Customer'" (click)="role = 'Customer'">
              <i class="bi bi-person"></i> I'm attending
            </button>
            <button type="button" [class.active]="role === 'Organizer'" (click)="role = 'Organizer'">
              <i class="bi bi-megaphone"></i> I'm organizing
            </button>
          </div>

          <form (ngSubmit)="submit()" #form="ngForm">
            <div class="mb-3">
              <label class="form-label">Full name</label>
              <input class="form-control" name="fullName" [(ngModel)]="model.fullName" required placeholder="e.g. Ayesha Rahman" />
            </div>

            @if (role === 'Organizer') {
              <div class="mb-3">
                <label class="form-label">Organization / brand name</label>
                <input class="form-control" name="organizationName" [(ngModel)]="model.organizationName" placeholder="e.g. Rhythm Events Ltd" />
              </div>
            }

            <div class="row g-3">
              <div class="col-md-7">
                <label class="form-label">Email</label>
                <input type="email" class="form-control" name="email" [(ngModel)]="model.email" required placeholder="you@example.com" />
              </div>
              <div class="col-md-5">
                <label class="form-label">Mobile</label>
                <input class="form-control" name="phone" [(ngModel)]="model.phone" placeholder="01XXXXXXXXX" maxlength="11" />
              </div>
            </div>

            <div class="mt-3">
              <label class="form-label">Password</label>
              <input
                type="password"
                class="form-control"
                name="password"
                [(ngModel)]="model.password"
                required
                minlength="8"
                placeholder="At least 8 characters"
              />
              <div class="form-text">Use at least 8 characters with letters and numbers.</div>
            </div>

            <div class="mb-3 mt-3">
              <label class="form-label">Confirm password</label>
              <input type="password" class="form-control" name="confirmPassword" [(ngModel)]="model.confirmPassword" required />
            </div>

            <button class="btn btn-primary btn-lg w-100" [disabled]="loading">
              @if (!loading) {
                <span>Create {{ role === 'Organizer' ? 'organizer' : 'customer' }} account</span>
              } @else {
                <span><span class="spinner-border spinner-border-sm me-2"></span>Creating account…</span>
              }
            </button>
          </form>

          <p class="text-center text-muted small mt-3 mb-0">
            Already have an account? <a routerLink="/login" class="fw-semibold">Sign in</a>
          </p>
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
      .role-toggle {
        display: grid;
        grid-template-columns: 1fr 1fr;
        background: #f3f4f6;
        border-radius: 12px;
        padding: 4px;
        gap: 4px;
      }
      .role-toggle button {
        border: 0;
        background: transparent;
        border-radius: 9px;
        padding: 0.55rem;
        font-weight: 600;
        font-size: 0.88rem;
        color: #6b7280;
      }
      .role-toggle button.active {
        background: #fff;
        color: var(--brand);
        box-shadow: 0 2px 8px rgba(17, 24, 39, 0.08);
      }
    `,
  ],
})
export class Registration {
  private auth = inject(AuthService);
  private router = inject(Router);
  private api = inject(ApiService);
  private toast = inject(ToastService);

  role = 'Customer';
  loading = false;
  error = '';
  model = {
    fullName: '',
    email: '',
    phone: '',
    organizationName: '',
    password: '',
    confirmPassword: '',
  };

  submit() {
    this.error = '';
    if (!this.model.fullName || !this.model.email || !this.model.password) {
      this.error = 'Full name, email and password are required.';
      return;
    }
    if (this.model.password !== this.model.confirmPassword) {
      this.error = 'Passwords do not match.';
      return;
    }
    if (this.model.password.length < 8) {
      this.error = 'Password must be at least 8 characters.';
      return;
    }

    this.loading = true;
    this.auth
      .register({ ...this.model, role: this.role })
      .subscribe({
        next: (result) => {
          this.loading = false;
          this.toast.success('Account created — welcome to EventHub!');
          this.router.navigate([
            result.user.role === 'Organizer' ? '/organizer/dashboard' : '/home',
          ]);
        },
        error: (error) => {
          this.loading = false;
          this.error = this.api.errorMessage(error);
        },
      });
  }
}
