import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { EventSummary } from '../core/models';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-admin-events',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      <div>
        <h1 class="page-title">Event administration</h1>
        <p class="page-sub">Review every event. Force-deleting cancels the event and refunds all customers first.</p>
      </div>
      <span class="badge badge-soft">{{ events.length }} events</span>
    </div>

    <div class="surface p-3 mb-4 d-flex flex-wrap gap-2 align-items-center">
      <input class="form-control form-control-sm w-auto" placeholder="Search events" [(ngModel)]="search" />
      <select class="form-select form-select-sm w-auto" [(ngModel)]="statusFilter">
        <option value="">All statuses</option>
        <option value="Published">Published</option>
        <option value="Draft">Draft</option>
        <option value="Postponed">Postponed</option>
        <option value="Cancelled">Cancelled</option>
        <option value="Completed">Completed</option>
        <option value="Unpublished">Unpublished</option>
      </select>
      <span class="ms-auto muted small">{{ filtered.length }} shown</span>
    </div>

    @if (loading) {
      <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
    } @else {
      <div class="surface">
        <div class="table-responsive">
          <table class="table table-modern">
            <thead><tr><th>Event</th><th>Organizer</th><th>Date</th><th>Status</th><th>Seats</th><th class="text-end">Actions</th></tr></thead>
            <tbody>
              @for (event of filtered; track event.eventId) {
                <tr>
                  <td style="min-width:220px">
                    <div class="fw-semibold">{{ event.eventName }}</div>
                    <div class="muted small">{{ event.location }}</div>
                  </td>
                  <td class="small">{{ event.organizerName }}</td>
                  <td class="small">{{ event.eventDate | date: 'dd MMM yyyy, h:mm a' }}</td>
                  <td><span class="status-badge" [class]="'status-' + event.status.toLowerCase()">{{ event.status }}</span></td>
                  <td class="small">{{ event.totalSeats - event.availableSeats }} / {{ event.totalSeats }}</td>
                  <td class="text-end text-nowrap" style="min-width:300px">
                    <a class="btn btn-sm btn-outline-primary" [routerLink]="['/organizer/reports']" [queryParams]="{ eventId: event.eventId }">Analytics</a>
                    @if (event.status !== 'Cancelled') {
                      <button class="btn btn-sm btn-outline-danger ms-1" (click)="openCancel(event)">Cancel event</button>
                    }
                    <button class="btn btn-sm btn-outline-dark ms-1" (click)="forceDelete(event)">Delete</button>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="text-center muted py-5">No events match.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }

    @if (cancelTarget) {
      <div class="modal-backdrop-custom" (click)="cancelTarget = null"></div>
      <div class="modal-panel">
        <h5 class="fw-bold text-danger">Cancel event</h5>
        <p class="muted small">
          {{ cancelTarget.eventName }} · {{ cancelTarget.organizerName }}<br />
          Every confirmed booking receives a 100% refund and all customers are notified.
        </p>
        <label class="form-label">Reason</label>
        <textarea class="form-control mb-3" rows="2" [(ngModel)]="cancelReason"></textarea>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary flex-grow-1" (click)="cancelTarget = null">Back</button>
          <button class="btn btn-danger flex-grow-1" [disabled]="saving" (click)="cancelEvent()">Cancel & refund</button>
        </div>
      </div>
    }
  `,
})
export class AdminEventsPage implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  events: EventSummary[] = [];
  loading = true;
  search = '';
  statusFilter = '';
  cancelTarget: EventSummary | null = null;
  cancelReason = 'Cancelled by administrator.';
  saving = false;

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.api.get<EventSummary[]>('admin/events').subscribe({
      next: (events) => {
        this.events = events;
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        this.toast.error(this.api.errorMessage(error));
      },
    });
  }

  get filtered(): EventSummary[] {
    const term = this.search.trim().toLowerCase();
    return this.events.filter((e) => {
      const matches = !term || e.eventName.toLowerCase().includes(term) || e.organizerName.toLowerCase().includes(term);
      return matches && (!this.statusFilter || e.status === this.statusFilter);
    });
  }

  openCancel(event: EventSummary) {
    this.cancelTarget = event;
    this.cancelReason = 'Cancelled by administrator.';
  }

  cancelEvent() {
    if (!this.cancelTarget) return;
    this.saving = true;
    this.api.post(`admin/events/${this.cancelTarget.eventId}/cancel`, { reason: this.cancelReason }).subscribe({
      next: (result: any) => {
        this.saving = false;
        this.cancelTarget = null;
        this.toast.success(`Event cancelled. ${result.cancelledBookings} booking(s) refunded.`);
        this.load();
      },
      error: (error) => {
        this.saving = false;
        this.toast.error(this.api.errorMessage(error));
      },
    });
  }

  forceDelete(event: EventSummary) {
    const message =
      `Delete "${event.eventName}"?\n\n` +
      'If it has live bookings, they will be cancelled and refunded 100% before the event is archived.';
    if (!confirm(message)) return;

    this.api.delete<any>(`admin/events/${event.eventId}?force=true`).subscribe({
      next: (result) => {
        this.toast.success(
          result.cancelledBookings > 0
            ? `Event archived. ${result.cancelledBookings} booking(s) refunded (৳${result.totalRefund}).`
            : 'Event archived.'
        );
        this.load();
      },
      error: (error) => this.toast.error(this.api.errorMessage(error)),
    });
  }
}
