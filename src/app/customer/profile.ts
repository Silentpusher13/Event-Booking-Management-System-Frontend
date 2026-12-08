import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container py-5">
      <div class="row g-4">
        <div class="col-lg-4">
          <div class="surface p-4 text-center">
            <span class="avatar avatar-lg mx-auto mb-3">{{ initials }}</span>
            <h4 class="fw-bold mb-1">{{ auth.user()?.fullName }}</h4>
            <p class="muted small mb-2">{{ auth.user()?.email }}</p>
            <span class="badge badge-soft">{{ auth.user()?.role }}</span>

            <hr class="hr-soft" />
            <div class="d-grid gap-2 text-start">
              <a class="btn btn-outline-primary" routerLink="/my-tickets"><i class="bi bi-ticket-perforated me-2"></i>My tickets</a>
              <a class="btn btn-outline-primary" routerLink="/my-waitlist"><i class="bi bi-hourglass-split me-2"></i>Waiting list</a>
              <a class="btn btn-outline-primary" routerLink="/notifications"><i class="bi bi-bell me-2"></i>Notifications</a>
              @if (auth.isOrganizer()) {
                <a class="btn btn-primary" routerLink="/organizer/dashboard"><i class="bi bi-speedometer2 me-2"></i>Organizer console</a>
              }
            </div>
          </div>
        </div>

        <div class="col-lg-8">
          <div class="surface p-4">
            <h5 class="fw-bold mb-1">Account details</h5>
            <p class="muted small">Keep your contact details up to date so we can reach you about your bookings.</p>

            <div class="row g-3 mt-2">
              <div class="col-md-6">
                <label class="form-label">Full name</label>
                <input class="form-control" [(ngModel)]="fullName" />
              </div>
              <div class="col-md-6">
                <label class="form-label">Email</label>
                <input class="form-control" [value]="auth.user()?.email" disabled />
              </div>
              <div class="col-md-6">
                <label class="form-label">Mobile number</label>
                <input class="form-control" maxlength="11" [(ngModel)]="phone" placeholder="01XXXXXXXXX" />
              </div>
              <div class="col-md-6">
                <label class="form-label">Role</label>
                <input class="form-control" [value]="auth.user()?.role" disabled />
              </div>
              @if (auth.user()?.organizationName) {
                <div class="col-md-6">
                  <label class="form-label">Organization</label>
                  <input class="form-control" [value]="auth.user()?.organizationName" disabled />
                </div>
              }
            </div>

            <button class="btn btn-primary mt-4" [disabled]="saving" (click)="save()">
              {{ saving ? 'Saving…' : 'Save changes' }}
            </button>
          </div>

          <div class="surface p-4 mt-4">
            <h6 class="fw-bold"><i class="bi bi-shield-lock text-brand me-2"></i>Security</h6>
            <p class="muted small mb-2">
              Passwords are stored using PBKDF2-SHA256 with per-user salts. Sessions expire after 12 hours
              and can be revoked from the account menu.
            </p>
            <a class="small" routerLink="/support">Need to change your password? Contact support.</a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .avatar-lg {
        width: 76px;
        height: 76px;
        border-radius: 50%;
        font-size: 1.5rem;
      }
    `,
  ],
})
export class ProfilePage implements OnInit {
  readonly auth = inject(AuthService);
  private api = inject(ApiService);
  private toast = inject(ToastService);

  fullName = '';
  phone = '';
  saving = false;

  get initials(): string {
    return (this.auth.user()?.fullName ?? '?')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('');
  }

  ngOnInit() {
    this.fullName = this.auth.user()?.fullName ?? '';
    this.phone = this.auth.user()?.phone ?? '';
    this.auth.refresh().subscribe({ next: () => this.ngOnInitValues(), error: () => undefined });
  }

  private ngOnInitValues() {
    this.fullName = this.auth.user()?.fullName ?? '';
    this.phone = this.auth.user()?.phone ?? '';
  }

  save() {
    const user = this.auth.user();
    if (!user) return;
    this.saving = true;
    this.api.put(`Users/UpdateUser/${user.id}`, { fullName: this.fullName, phone: this.phone }).subscribe({
      next: () => {
        this.saving = false;
        this.auth.refresh().subscribe();
        this.toast.success('Profile updated.');
      },
      error: (error) => {
        this.saving = false;
        this.toast.error(this.api.errorMessage(error));
      },
    });
  }
}
