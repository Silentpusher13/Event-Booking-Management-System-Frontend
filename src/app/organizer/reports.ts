import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Chart } from 'chart.js/auto';
import { ApiService } from '../core/api.service';
import { Dashboard, EventAnalytics, EventSummary } from '../core/models';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-org-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      <div>
        <h1 class="page-title">Analytics & reports</h1>
        <p class="page-sub">Tickets sold, occupancy, revenue, refunds and booking trends.</p>
      </div>
      <button class="btn btn-outline-primary" (click)="downloadEvents()"><i class="bi bi-download me-1"></i>Export all events</button>
    </div>

    <div class="surface p-3 mb-4">
      <div class="row g-2 align-items-end">
        <div class="col-md-6">
          <label class="form-label">Event</label>
          <select class="form-select" [(ngModel)]="eventId" (ngModelChange)="onSelect()">
            <option [ngValue]="null">All events (summary)</option>
            @for (event of events; track event.eventId) { <option [ngValue]="event.eventId">{{ event.eventName }}</option> }
          </select>
        </div>
        <div class="col-md-6 d-flex gap-2">
          <button class="btn btn-outline-secondary" [disabled]="!eventId" (click)="downloadBookings()">
            <i class="bi bi-filetype-csv me-1"></i>Bookings CSV
          </button>
          <button class="btn btn-outline-secondary" [disabled]="!eventId" (click)="downloadAttendance()">
            <i class="bi bi-filetype-csv me-1"></i>Attendance CSV
          </button>
        </div>
      </div>
    </div>

    @if (analytics) {
      <div class="row g-3 mb-4">
        <div class="col-6 col-xl-3"><div class="stat-card"><div class="stat-label">Tickets sold</div><div class="stat-value">{{ analytics.ticketsSold }}</div><div class="muted small">of {{ analytics.totalSeats }} seats</div></div></div>
        <div class="col-6 col-xl-3"><div class="stat-card"><div class="stat-label">Occupancy</div><div class="stat-value">{{ analytics.occupancyRate }}%</div><div class="progress mt-2" style="height:5px"><div class="progress-bar bg-primary" [style.width.%]="analytics.occupancyRate"></div></div></div></div>
        <div class="col-6 col-xl-3"><div class="stat-card"><div class="stat-label">Gross revenue</div><div class="stat-value">৳{{ analytics.grossRevenue | number: '1.0-0' }}</div><div class="muted small">net ৳{{ analytics.netRevenue | number: '1.0-0' }}</div></div></div>
        <div class="col-6 col-xl-3"><div class="stat-card"><div class="stat-label">Cancellation rate</div><div class="stat-value">{{ analytics.cancellationRate }}%</div><div class="muted small">{{ analytics.cancelledBookings }} cancelled</div></div></div>
      </div>

      <div class="row g-4 mb-4">
        <div class="col-lg-8">
          <div class="surface p-4 h-100">
            <h6 class="fw-bold mb-1">Booking trend</h6>
            <div class="muted small mb-3">Bookings and tickets over the last 14 days</div>
            <div style="height: 250px"><canvas id="report-trend-chart"></canvas></div>
          </div>
        </div>
        <div class="col-lg-4">
          <div class="surface p-4 h-100">
            <h6 class="fw-bold mb-3">Event health</h6>
            <div class="d-flex justify-content-between py-2 border-bottom"><span class="muted small">Confirmed bookings</span><strong>{{ analytics.confirmedBookings }}</strong></div>
            <div class="d-flex justify-content-between py-2 border-bottom"><span class="muted small">Pending bookings</span><strong>{{ analytics.pendingBookings }}</strong></div>
            <div class="d-flex justify-content-between py-2 border-bottom"><span class="muted small">Checked in</span><strong>{{ analytics.checkedIn }} ({{ analytics.attendanceRate }}%)</strong></div>
            <div class="d-flex justify-content-between py-2 border-bottom"><span class="muted small">Refunded</span><strong>৳{{ analytics.refundedAmount | number: '1.0-0' }}</strong></div>
            <div class="d-flex justify-content-between py-2 border-bottom"><span class="muted small">Waiting list</span><strong>{{ analytics.waitlistWaiting }} waiting / {{ analytics.waitlistNotified }} notified</strong></div>
            <div class="d-flex justify-content-between py-2"><span class="muted small">Seats available</span><strong>{{ analytics.availableSeats }}</strong></div>
          </div>
        </div>
      </div>

      <div class="row g-4">
        <div class="col-lg-6">
          <div class="surface p-4">
            <h6 class="fw-bold mb-3">Refund tiers</h6>
            <table class="table table-sm table-modern mb-0">
              <thead><tr><th>Hours before event</th><th class="text-end">Refund</th></tr></thead>
              <tbody>
                @for (tier of analytics.refundTiers; track tier.minHoursBeforeEvent) {
                  <tr><td>{{ tier.minHoursBeforeEvent }}h+</td><td class="text-end fw-semibold">{{ tier.refundPercent }}%</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>
        <div class="col-lg-6">
          <div class="surface p-4">
            <h6 class="fw-bold mb-3">Event details</h6>
            <div class="d-flex justify-content-between py-2 border-bottom"><span class="muted small">Event</span><strong class="text-end">{{ analytics.eventName }}</strong></div>
            <div class="d-flex justify-content-between py-2 border-bottom"><span class="muted small">Date</span><strong>{{ analytics.eventDate | date: 'dd MMM yyyy, h:mm a' }}</strong></div>
            <div class="d-flex justify-content-between py-2 border-bottom"><span class="muted small">Status</span><span class="status-badge" [class]="'status-' + analytics.status.toLowerCase()">{{ analytics.status }}</span></div>
            <div class="d-flex justify-content-between py-2"><span class="muted small">Capacity</span><strong>{{ analytics.totalSeats }}</strong></div>
          </div>
        </div>
      </div>
    } @else if (dashboard) {
      <div class="row g-3 mb-4">
        <div class="col-6 col-xl-3"><div class="stat-card"><div class="stat-label">Tickets sold</div><div class="stat-value">{{ dashboard.ticketsSold }}</div></div></div>
        <div class="col-6 col-xl-3"><div class="stat-card"><div class="stat-label">Revenue</div><div class="stat-value">৳{{ dashboard.revenue | number: '1.0-0' }}</div></div></div>
        <div class="col-6 col-xl-3"><div class="stat-card"><div class="stat-label">Occupancy</div><div class="stat-value">{{ dashboard.occupancyRate }}%</div></div></div>
        <div class="col-6 col-xl-3"><div class="stat-card"><div class="stat-label">Refunded</div><div class="stat-value">৳{{ dashboard.refundedAmount | number: '1.0-0' }}</div></div></div>
      </div>

      <div class="surface p-4">
        <h6 class="fw-bold mb-3">All events</h6>
        <div class="table-responsive">
          <table class="table table-modern">
            <thead><tr><th>Event</th><th>Date</th><th>Status</th><th>Seats left</th><th class="text-end">View</th></tr></thead>
            <tbody>
              @for (event of events; track event.eventId) {
                <tr>
                  <td class="small fw-semibold">{{ event.eventName }}</td>
                  <td class="small">{{ event.eventDate | date: 'dd MMM yyyy' }}</td>
                  <td><span class="status-badge" [class]="'status-' + event.status.toLowerCase()">{{ event.status }}</span></td>
                  <td class="small">{{ event.availableSeats }} / {{ event.totalSeats }}</td>
                  <td class="text-end"><button class="btn btn-sm btn-outline-primary" (click)="eventId = event.eventId; onSelect()">Analytics</button></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }
  `,
})
export class OrgReports implements OnInit, AfterViewInit, OnDestroy {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);

  @ViewChild('trendChart') trendCanvas?: ElementRef<HTMLCanvasElement>;

  events: EventSummary[] = [];
  eventId: number | null = null;
  analytics: EventAnalytics | null = null;
  dashboard: Dashboard | null = null;
  private chart?: Chart;
  private viewReady = false;

  ngOnInit() {
    const param = Number(this.route.snapshot.queryParamMap.get('eventId'));
    this.api.get<EventSummary[]>('organizer/events').subscribe({ next: (events) => (this.events = events) });
    this.api.get<Dashboard>('organizer/dashboard').subscribe({ next: (dashboard) => (this.dashboard = dashboard) });

    if (param) {
      this.eventId = param;
      this.onSelect();
    }
  }

  ngAfterViewInit() {
    this.viewReady = true;
    this.renderChart();
  }

  ngOnDestroy() {
    this.chart?.destroy();
  }

  onSelect() {
    if (!this.eventId) {
      this.analytics = null;
      this.chart?.destroy();
      return;
    }
    this.api.get<EventAnalytics>(`organizer/events/${this.eventId}/analytics`).subscribe({
      next: (analytics) => {
        this.analytics = analytics;
        this.renderChart();
      },
      error: (error) => this.toast.error(this.api.errorMessage(error)),
    });
  }

  private renderChart(attempt = 0) {
    if (!this.analytics) return;
    const canvas = document.getElementById('report-trend-chart') as HTMLCanvasElement | null;
    if (!canvas) {
      if (attempt < 20) setTimeout(() => this.renderChart(attempt + 1), 80);
      return;
    }
    this.chart?.destroy();
    this.chart = new Chart(canvas, {
        type: 'bar',
        data: {
          labels: this.analytics!.bookingTrend.map((p) => p.date.slice(5)),
          datasets: [
            {
              label: 'Tickets',
              data: this.analytics!.bookingTrend.map((p) => p.tickets),
              backgroundColor: 'rgba(79,70,229,0.75)',
              borderRadius: 5,
            },
            {
              label: 'Bookings',
              data: this.analytics!.bookingTrend.map((p) => p.bookings),
              backgroundColor: 'rgba(245,158,11,0.7)',
              borderRadius: 5,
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
  }

  downloadEvents() {
    this.save('organizer/export/events.csv', 'events.csv');
  }

  downloadBookings() {
    if (this.eventId) this.save(`organizer/events/${this.eventId}/export/bookings.csv`, `bookings-event-${this.eventId}.csv`);
  }

  downloadAttendance() {
    if (this.eventId) this.save(`organizer/events/${this.eventId}/export/attendance.csv`, `attendance-event-${this.eventId}.csv`);
  }

  private save(path: string, filename: string) {
    this.api.download(path).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        URL.revokeObjectURL(url);
      },
      error: (error) => this.toast.error(this.api.errorMessage(error)),
    });
  }
}
