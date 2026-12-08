import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Chart } from 'chart.js/auto';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { Dashboard } from '../core/models';

@Component({
  selector: 'app-org-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    @if (data) {
      <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <h1 class="page-title">Welcome back, {{ firstName }}</h1>
          <p class="page-sub">Here is how your events are performing today.</p>
        </div>
        <div class="d-flex gap-2">
          <a class="btn btn-outline-primary" routerLink="/organizer/reports"><i class="bi bi-graph-up me-1"></i>Reports</a>
          <a class="btn btn-primary" routerLink="/organizer/events"><i class="bi bi-plus-lg me-1"></i>New event</a>
        </div>
      </div>

      <div class="row g-3 mb-4">
        <div class="col-6 col-xl-3">
          <div class="stat-card d-flex justify-content-between align-items-start">
            <div><div class="stat-label">Tickets sold</div><div class="stat-value">{{ data.ticketsSold }}</div></div>
            <span class="stat-icon"><i class="bi bi-ticket-perforated"></i></span>
          </div>
        </div>
        <div class="col-6 col-xl-3">
          <div class="stat-card d-flex justify-content-between align-items-start">
            <div><div class="stat-label">Revenue</div><div class="stat-value">৳{{ data.revenue | number: '1.0-0' }}</div></div>
            <span class="stat-icon"><i class="bi bi-cash-stack"></i></span>
          </div>
        </div>
        <div class="col-6 col-xl-3">
          <div class="stat-card d-flex justify-content-between align-items-start">
            <div><div class="stat-label">Occupancy</div><div class="stat-value">{{ data.occupancyRate }}%</div></div>
            <span class="stat-icon"><i class="bi bi-grid-3x3-gap"></i></span>
          </div>
        </div>
        <div class="col-6 col-xl-3">
          <div class="stat-card d-flex justify-content-between align-items-start">
            <div><div class="stat-label">Waiting list</div><div class="stat-value">{{ data.waitlistCount }}</div></div>
            <span class="stat-icon"><i class="bi bi-hourglass-split"></i></span>
          </div>
        </div>
      </div>

      <div class="row g-4 mb-4">
        <div class="col-lg-8">
          <div class="surface p-4 h-100">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h6 class="fw-bold mb-0">Booking trend</h6>
                <div class="muted small">Confirmed bookings over the last 14 days</div>
              </div>
              <span class="badge badge-soft">৳{{ data.revenue | number: '1.0-0' }} total</span>
            </div>
            <div style="height: 260px"><canvas id="org-trend-chart"></canvas></div>
          </div>
        </div>

        <div class="col-lg-4">
          <div class="surface p-4 mb-3">
            <h6 class="fw-bold mb-3">Needs attention</h6>
            <a class="attention-row" routerLink="/organizer/refunds">
              <span class="attention-icon warn"><i class="bi bi-arrow-counterclockwise"></i></span>
              <div class="flex-grow-1">
                <div class="fw-semibold small">Cancellation requests</div>
                <div class="muted" style="font-size:.75rem">Awaiting your review</div>
              </div>
              <span class="badge" [class.bg-warning]="data.pendingCancellations > 0" [class.text-dark]="data.pendingCancellations > 0" [class.bg-light]="data.pendingCancellations === 0">
                {{ data.pendingCancellations }}
              </span>
            </a>
            <a class="attention-row" routerLink="/organizer/refunds">
              <span class="attention-icon"><i class="bi bi-credit-card"></i></span>
              <div class="flex-grow-1">
                <div class="fw-semibold small">Refunds to process</div>
                <div class="muted" style="font-size:.75rem">Approved, awaiting payout</div>
              </div>
              <span class="badge" [class.bg-warning]="data.pendingRefunds > 0" [class.text-dark]="data.pendingRefunds > 0" [class.bg-light]="data.pendingRefunds === 0">
                {{ data.pendingRefunds }}
              </span>
            </a>
            <a class="attention-row" routerLink="/organizer/bookings">
              <span class="attention-icon"><i class="bi bi-person-check"></i></span>
              <div class="flex-grow-1">
                <div class="fw-semibold small">Manual bookings</div>
                <div class="muted" style="font-size:.75rem">Waiting for approval</div>
              </div>
              <span class="badge bg-light">{{ data.pendingBookings }}</span>
            </a>
          </div>

          <div class="surface p-4">
            <h6 class="fw-bold mb-2">Refunded</h6>
            <div class="stat-value" style="font-size:1.5rem">৳{{ data.refundedAmount | number: '1.0-0' }}</div>
            <div class="muted small">Processed refunds · cancellation rate {{ data.cancellationRate }}%</div>
          </div>
        </div>
      </div>

      <div class="surface">
        <div class="d-flex justify-content-between align-items-center p-4 pb-2">
          <h6 class="fw-bold mb-0">Upcoming events</h6>
          <a class="small fw-semibold" routerLink="/organizer/events">Manage all</a>
        </div>
        <div class="table-responsive">
          <table class="table table-modern">
            <thead><tr><th>Event</th><th>Date</th><th>Status</th><th>Seats left</th><th class="text-end">Actions</th></tr></thead>
            <tbody>
              @for (event of data.upcomingEvents; track event.eventId) {
                <tr>
                  <td>
                    <div class="fw-semibold">{{ event.eventName }}</div>
                    <div class="muted small">{{ event.location }}</div>
                  </td>
                  <td>{{ event.eventDate | date: 'dd MMM, h:mm a' }}</td>
                  <td><span class="status-badge" [class]="'status-' + event.status.toLowerCase()">{{ event.status }}</span></td>
                  <td>{{ event.availableSeats }} / {{ event.totalSeats }}</td>
                  <td class="text-end">
                    <a class="btn btn-sm btn-outline-primary" [routerLink]="['/organizer/reports']" [queryParams]="{ eventId: event.eventId }">Analytics</a>
                    <a class="btn btn-sm btn-outline-secondary ms-1" routerLink="/organizer/bookings" [queryParams]="{ eventId: event.eventId }">Bookings</a>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="5" class="text-center muted py-4">No upcoming events. Create one to get started.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    } @else {
      <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
    }
  `,
  styles: [
    `
      .attention-row {
        display: flex;
        align-items: center;
        gap: 0.65rem;
        padding: 0.6rem 0;
        border-bottom: 1px solid var(--line);
        color: inherit;
      }
      .attention-row:last-child {
        border-bottom: 0;
      }
      .attention-icon {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        background: var(--brand-soft);
        color: var(--brand);
        display: grid;
        place-items: center;
      }
      .attention-icon.warn {
        background: #fffbeb;
        color: #b45309;
      }
    `,
  ],
})
export class OrgDashboard implements OnInit, AfterViewInit, OnDestroy {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  @ViewChild('trendChart') trendCanvas?: ElementRef<HTMLCanvasElement>;

  data: Dashboard | null = null;
  private chart?: Chart;
  private viewReady = false;

  get firstName(): string {
    return (this.auth.user()?.fullName ?? 'organizer').split(' ')[0];
  }

  ngOnInit() {
    this.api.get<Dashboard>('organizer/dashboard').subscribe({
      next: (data) => {
        this.data = data;
        this.renderChart();
      },
    });
  }

  ngAfterViewInit() {
    this.viewReady = true;
    this.renderChart();
  }

  ngOnDestroy() {
    this.chart?.destroy();
  }

  private renderChart(attempt = 0) {
    if (!this.data) return;
    const canvas = document.getElementById('org-trend-chart') as HTMLCanvasElement | null;
    if (!canvas) {
      if (attempt < 20) setTimeout(() => this.renderChart(attempt + 1), 80);
      return;
    }

    try {
      this.chart?.destroy();
      this.chart = new Chart(canvas, {
        type: 'line',
        data: {
          labels: this.data.bookingTrend.map((p) => p.date.slice(5)),
          datasets: [
            {
              label: 'Bookings',
              data: this.data.bookingTrend.map((p) => p.bookings),
              borderColor: '#4f46e5',
              backgroundColor: 'rgba(79,70,229,0.12)',
              fill: true,
              tension: 0.35,
              pointRadius: 2,
            },
            {
              label: 'Tickets',
              data: this.data.bookingTrend.map((p) => p.tickets),
              borderColor: '#f59e0b',
              backgroundColor: 'rgba(245,158,11,0.08)',
              tension: 0.35,
              pointRadius: 2,
              borderDash: [4, 3],
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, usePointStyle: true } } },
          scales: {
            y: { beginAtZero: true, grid: { color: '#f1f2f6' }, ticks: { precision: 0 } },
            x: { grid: { display: false } },
          },
        },
      });
    } catch (error) {
      console.error('Booking trend chart failed', error);
    }
  }
}