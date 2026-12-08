import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { AdminUser } from '../core/models';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      <div>
        <h1 class="page-title">Users & roles</h1>
        <p class="page-sub">Promote customers to organizers, grant admin access or suspend accounts.</p>
      </div>
      <span class="badge badge-soft">{{ users.length }} accounts</span>
    </div>

    <div class="surface p-3 mb-4 d-flex flex-wrap gap-2 align-items-center">
      <input class="form-control form-control-sm w-auto" placeholder="Search name, email or phone" [(ngModel)]="search" />
      <select class="form-select form-select-sm w-auto" [(ngModel)]="roleFilter" (ngModelChange)="load()">
        <option value="">All roles</option>
        <option value="Customer">Customers</option>
        <option value="Organizer">Organizers</option>
        <option value="Admin">Admins</option>
      </select>
      <span class="ms-auto muted small">Role changes are audited</span>
    </div>

    @if (loading) {
      <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
    } @else {
      <div class="surface">
        <div class="table-responsive">
          <table class="table table-modern">
            <thead>
              <tr><th>User</th><th>Role</th><th>Contact</th><th>Activity</th><th>Joined</th><th class="text-end">Status</th></tr>
            </thead>
            <tbody>
              @for (user of visible; track user.id) {
                <tr>
                  <td>
                    <div class="d-flex align-items-center gap-2">
                      <span class="avatar">{{ initials(user) }}</span>
                      <div>
                        <div class="fw-semibold small">{{ user.fullName }}</div>
                        <div class="muted small">{{ user.email }}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <select class="form-select form-select-sm w-auto" [ngModel]="user.role" (ngModelChange)="changeRole(user, $event)">
                      <option value="Customer">Customer</option>
                      <option value="Organizer">Organizer</option>
                      <option value="Admin">Admin</option>
                    </select>
                    @if (user.organizationName) { <div class="muted small mt-1">{{ user.organizationName }}</div> }
                  </td>
                  <td class="small">{{ user.phone || '—' }}</td>
                  <td class="small">{{ user.events }} event(s)<div class="muted">{{ user.bookings }} booking(s)</div></td>
                  <td class="small">{{ user.createdAt | date: 'dd MMM yyyy' }}</td>
                  <td class="text-end">
                    <span class="status-badge me-2" [class]="user.isActive ? 'status-confirmed' : 'status-cancelled'">
                      {{ user.isActive ? 'Active' : 'Suspended' }}
                    </span>
                    <button class="btn btn-sm" [class.btn-outline-danger]="user.isActive" [class.btn-outline-success]="!user.isActive"
                      [disabled]="user.id === auth.user()?.id" (click)="toggleActive(user)">
                      {{ user.isActive ? 'Suspend' : 'Reactivate' }}
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="text-center muted py-5">No users match.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }
  `,
})
export class AdminUsersPage implements OnInit {
  readonly auth = inject(AuthService);
  private api = inject(ApiService);
  private toast = inject(ToastService);

  users: AdminUser[] = [];
  loading = true;
  search = '';
  roleFilter = '';

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.api.get<AdminUser[]>('admin/users', { role: this.roleFilter || undefined }).subscribe({
      next: (users) => {
        this.users = users;
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        this.toast.error(this.api.errorMessage(error));
      },
    });
  }

  get visible(): AdminUser[] {
    const term = this.search.trim().toLowerCase();
    if (!term) return this.users;
    return this.users.filter((u) =>
      [u.fullName, u.email, u.phone, u.organizationName].filter(Boolean).some((v) => v!.toLowerCase().includes(term))
    );
  }

  initials(user: AdminUser): string {
    return user.fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('');
  }

  changeRole(user: AdminUser, role: string) {
    if (role === user.role) return;
    if (user.id === this.auth.user()?.id && role !== 'Admin') {
      this.toast.error('You cannot remove your own admin role.');
      this.load();
      return;
    }
    this.api.put<AdminUser>(`admin/users/${user.id}/role`, { role }).subscribe({
      next: (updated) => {
        Object.assign(user, updated);
        this.toast.success(`${user.fullName} is now ${role}.`);
      },
      error: (error) => {
        this.toast.error(this.api.errorMessage(error));
        this.load();
      },
    });
  }

  toggleActive(user: AdminUser) {
    if (!confirm(`${user.isActive ? 'Suspend' : 'Reactivate'} ${user.fullName}?`)) return;
    this.api.put<AdminUser>(`admin/users/${user.id}/status`, { isActive: !user.isActive }).subscribe({
      next: (updated) => {
        Object.assign(user, updated);
        this.toast.success(updated.isActive ? 'Account reactivated.' : 'Account suspended and sessions revoked.');
      },
      error: (error) => this.toast.error(this.api.errorMessage(error)),
    });
  }
}
