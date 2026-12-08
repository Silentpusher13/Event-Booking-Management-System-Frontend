import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AdminStats, AuditEntry } from '../core/models';

@Component({
  selector: 'app-admin-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    @if (stats) {
      <h1 class="page-title mb-1">System overview</h1>
      <p class="page-sub mb-4">Platform-wide health, revenue and administrative activity.</p>

      <div class="row g-3 mb-4">
        <div class="col-6 col-xl-3"><div class="stat-card"><div class="stat-label">Users</div><div class="stat-value">{{ stats.totalUsers }}</div><div class="muted small">{{ stats.customers }} customers · {{ stats.organizers }} organizers</div></div></div>
        <div class="col-6 col-xl-3"><div class="stat-card"><div class="stat-label">Events</div><div class="stat-value">{{ stats.totalEvents }}</div><div class="muted small">{{ stats.publishedEvents }} published</div></div></div>
        <div class="col-6 col-xl-3"><div class="stat-card"><div class="stat-label">Bookings</div><div class="stat-value">{{ stats.totalBookings }}</div><div class="muted small">{{ stats.confirmedBookings }} confirmed</div></div></div>
        <div class="col-6 col-xl-3"><div class="stat-card"><div class="stat-label">Gross revenue</div><div class="stat-value">৳{{ stats.grossRevenue | number: '1.0-0' }}</div><div class="muted small">refunded ৳{{ stats.processedRefundAmount | number: '1.0-0' }}</div></div></div>
      </div>

      <div class="row g-3 mb-4">
        <div class="col-md-4">
          <a class="surface p-4 d-flex align-items-center gap-3 action-card" routerLink="/admin/users">
            <span class="action-icon"><i class="bi bi-people"></i></span>
            <div><div class="fw-bold">Users & roles</div><div class="muted small">Promote organizers, suspend accounts</div></div>
            <i class="bi bi-arrow-right ms-auto"></i>
          </a>
        </div>
        <div class="col-md-4">
          <a class="surface p-4 d-flex align-items-center gap-3 action-card" routerLink="/admin/events">
            <span class="action-icon"><i class="bi bi-calendar2-week"></i></span>
            <div><div class="fw-bold">Event administration</div><div class="muted small">Force-cancel, refund and archive</div></div>
            <i class="bi bi-arrow-right ms-auto"></i>
          </a>
        </div>
        <div class="col-md-4">
          <a class="surface p-4 d-flex align-items-center gap-3 action-card" routerLink="/organizer/refunds">
            <span class="action-icon"><i class="bi bi-arrow-counterclockwise"></i></span>
            <div><div class="fw-bold">Refund queues</div><div class="muted small">{{ stats.pendingRefunds }} refunds awaiting payout</div></div>
            <i class="bi bi-arrow-right ms-auto"></i>
          </a>
        </div>
      </div>

      <div class="row g-4">
        <div class="col-lg-8">
          <div class="surface p-4">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h6 class="fw-bold mb-0"><i class="bi bi-clipboard-data text-brand me-2"></i>Audit log</h6>
              <span class="muted small">Latest 40 actions</span>
            </div>
            <div class="table-responsive" style="max-height: 430px; overflow:auto">
              <table class="table table-modern">
                <thead><tr><th>Action</th><th>Actor</th><th>Entity</th><th>Details</th><th>When</th></tr></thead>
                <tbody>
                  @for (entry of audit; track entry.id) {
                    <tr>
                      <td class="small fw-semibold">{{ entry.action }}</td>
                      <td class="small">{{ entry.actor }}</td>
                      <td class="small">{{ entry.entity }} {{ entry.entityId }}</td>
                      <td class="small muted">{{ entry.details | slice: 0 : 90 }}</td>
                      <td class="small">{{ entry.createdAt | date: 'dd MMM, h:mm a' }}</td>
                    </tr>
                  } @empty {
                    <tr><td colspan="5" class="text-center muted py-4">No audit entries.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="col-lg-4">
          <div class="surface p-4 mb-4">
            <h6 class="fw-bold mb-3">Refunds</h6>
            <div class="d-flex justify-content-between py-2 border-bottom"><span class="muted small">Pending refunds</span><strong>{{ stats.pendingRefunds }}</strong></div>
            <div class="d-flex justify-content-between py-2 border-bottom"><span class="muted small">Pending value</span><strong>৳{{ stats.pendingRefundAmount | number: '1.0-0' }}</strong></div>
            <div class="d-flex justify-content-between py-2 border-bottom"><span class="muted small">Processed</span><strong>৳{{ stats.processedRefundAmount | number: '1.0-0' }}</strong></div>
            <div class="d-flex justify-content-between py-2"><span class="muted small">Waiting list</span><strong>{{ stats.waitlistEntries }}</strong></div>
          </div>

          <div class="surface p-4">
            <h6 class="fw-bold mb-2">Business rules in force</h6>
            <ul class="small muted ps-3 mb-0">
              <li class="mb-1">Serializable seat allocation</li>
              <li class="mb-1">15-minute payment hold</li>
              <li class="mb-1">100/75/50/0% refund tiers</li>
              <li class="mb-1">Organizer approval before refunds</li>
              <li>Force-delete cancels and refunds first</li>
            </ul>
          </div>
        </div>
      </div>
    } @else {
      <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
    }
  `,
  styles: [
    `
      .action-card {
        color: inherit;
        transition: transform 0.2s ease, box-shadow 0.2s ease;
      }
      .action-card:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-sm);
      }
      .action-icon {
        width: 44px;
        height: 44px;
        border-radius: 12px;
        background: var(--brand-soft);
        color: var(--brand);
        display: grid;
        place-items: center;
        font-size: 1.1rem;
      }
    `,
  ],
})
export class AdminHome implements OnInit {
  private api = inject(ApiService);
  stats: AdminStats | null = null;
  audit: AuditEntry[] = [];

  ngOnInit() {
    this.api.get<AdminStats>('admin/stats').subscribe({ next: (stats) => (this.stats = stats) });
    this.api.get<AuditEntry[]>('admin/audit', { limit: 40 }).subscribe({ next: (audit) => (this.audit = audit) });
  }
}
