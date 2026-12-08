import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../core/api.service';
import { EventSummary, WaitlistEntry } from '../core/models';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-org-waitlist',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      <div>
        <h1 class="page-title">Waiting list</h1>
        <p class="page-sub">Freed seats are offered automatically by priority; you can also offer or reorder manually.</p>
      </div>
      <button class="btn btn-outline-primary" (click)="load()"><i class="bi bi-arrow-clockwise me-1"></i>Refresh</button>
    </div>

    <div class="surface p-3 mb-4">
      <label class="form-label mb-1">Event</label>
      <select class="form-select w-auto" [(ngModel)]="eventId" (ngModelChange)="load()">
        <option [ngValue]="null">Select an event…</option>
        @for (event of events; track event.eventId) {
          <option [ngValue]="event.eventId">{{ event.eventName }} — {{ event.availableSeats }} seats free</option>
        }
      </select>
    </div>

    <div class="row g-3 mb-4">
      <div class="col-md-3"><div class="stat-card"><div class="stat-label">Waiting</div><div class="stat-value">{{ count('Waiting') }}</div></div></div>
      <div class="col-md-3"><div class="stat-card"><div class="stat-label">Notified</div><div class="stat-value">{{ count('Notified') }}</div></div></div>
      <div class="col-md-3"><div class="stat-card"><div class="stat-label">Converted</div><div class="stat-value">{{ count('Converted') }}</div></div></div>
      <div class="col-md-3"><div class="stat-card"><div class="stat-label">Left / expired</div><div class="stat-value">{{ count('Cancelled') + count('Expired') + count('Removed') }}</div></div></div>
    </div>

    @if (!eventId) {
      <div class="surface empty-state"><i class="bi bi-hourglass"></i> Choose an event to see its waiting list.</div>
    } @else if (loading) {
      <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
    } @else {
      <div class="surface">
        <div class="table-responsive">
          <table class="table table-modern">
            <thead>
              <tr><th>#</th><th>Customer</th><th>Requested</th><th>Status</th><th>Joined</th><th>Claim window</th><th class="text-end">Actions</th></tr>
            </thead>
            <tbody>
              @for (entry of entries; track entry.id) {
                <tr>
                  <td><span class="fw-bold">{{ entry.position }}</span></td>
                  <td>
                    <div class="fw-semibold small">{{ entry.customerName }}</div>
                    <div class="muted small">{{ entry.customerEmail }}</div>
                    <div class="muted small">{{ entry.customerPhone }}</div>
                  </td>
                  <td class="small">{{ entry.seatsRequested }} seat(s) · {{ entry.sectionPreference || 'Any' }}</td>
                  <td><span class="status-badge" [class]="'status-' + entry.status.toLowerCase()">{{ entry.status }}</span></td>
                  <td class="small">{{ entry.joinedAt | date: 'dd MMM, h:mm a' }}</td>
                  <td class="small">
                    @if (entry.claimExpiresAt) {
                      {{ entry.claimExpiresAt | date: 'h:mm a' }}
                    } @else { — }
                  </td>
                  <td class="text-end">
                    @if (entry.status === 'Waiting') {
                      <button class="btn btn-sm btn-success me-1" (click)="notify(entry)"
                        [disabled]="availableSeats < entry.seatsRequested"
                        [title]="availableSeats < entry.seatsRequested ? 'Not enough free seats right now' : 'Offer seats'">
                        <i class="bi bi-bell"></i> Offer
                      </button>
                      <button class="btn btn-sm btn-outline-primary me-1" (click)="prioritize(entry)" title="Move to front"><i class="bi bi-arrow-up-circle"></i></button>
                      <button class="btn btn-sm btn-outline-danger" (click)="remove(entry)"><i class="bi bi-x"></i></button>
                    } @else if (entry.status === 'Notified') {
                      <span class="muted small me-2">Offer sent</span>
                      <button class="btn btn-sm btn-outline-danger" (click)="remove(entry)"><i class="bi bi-x"></i></button>
                    }
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="7" class="text-center muted py-5">Nobody is waiting for this event.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <div class="surface p-4 mt-4">
        <h6 class="fw-bold"><i class="bi bi-cpu text-brand me-2"></i>How the queue is ordered</h6>
        <p class="muted small mb-0">
          Priority combines arrival time with a small boost for smaller parties, so freed seats are
          filled with the fewest wasted seats. When seats become available the top entries are offered
          a 30-minute claim window; notified parties are counted against inventory so the same seat is
          never promised twice. Unclaimed offers expire and the next customer is offered the seat.
        </p>
      </div>
    }
  `,
})
export class OrgWaitlist implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);

  events: EventSummary[] = [];
  entries: WaitlistEntry[] = [];
  eventId: number | null = null;
  loading = false;

  ngOnInit() {
    const param = Number(this.route.snapshot.queryParamMap.get('eventId'));
    this.api.get<EventSummary[]>('organizer/events').subscribe({ next: (events) => (this.events = events) });
    if (param) {
      this.eventId = param;
      this.load();
    }
  }

  load() {
    if (!this.eventId) return;
    this.loading = true;
    this.api.get<WaitlistEntry[]>(`organizer/events/${this.eventId}/waitlist`).subscribe({
      next: (entries) => {
        this.entries = entries;
        this.loading = false;
      },
      error: (error) => {
        this.toast.error(this.api.errorMessage(error));
        this.loading = false;
      },
    });
  }

  count(status: string): number {
    return this.entries.filter((e) => e.status === status).length;
  }

  get availableSeats(): number {
    return this.events.find((e) => e.eventId === this.eventId)?.availableSeats ?? 0;
  }

  notify(entry: WaitlistEntry) {
    this.api.post(`organizer/waitlist/${entry.id}/notify`).subscribe({
      next: () => {
        this.toast.success(`Offer sent to ${entry.customerName}.`);
        this.load();
      },
      error: (error) => this.toast.error(this.api.errorMessage(error)),
    });
  }

  prioritize(entry: WaitlistEntry) {
    this.api.post(`organizer/waitlist/${entry.id}/prioritize`).subscribe({
      next: () => {
        this.toast.info(`${entry.customerName} moved to the front of the queue.`);
        this.load();
      },
      error: (error) => this.toast.error(this.api.errorMessage(error)),
    });
  }

  remove(entry: WaitlistEntry) {
    if (!confirm(`Remove ${entry.customerName} from the waiting list?`)) return;
    this.api.delete(`organizer/waitlist/${entry.id}`).subscribe({
      next: () => {
        this.toast.info('Entry removed.');
        this.load();
      },
      error: (error) => this.toast.error(this.api.errorMessage(error)),
    });
  }
}
