import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { WaitlistEntry } from '../core/models';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-waitlist',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container py-5">
      <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <div class="section-eyebrow">Intelligent queue</div>
          <h1 class="page-title">My waiting list</h1>
          <p class="page-sub">When seats are released we offer them to the longest-waiting customers first.</p>
        </div>
        <a class="btn btn-outline-primary" routerLink="/events">Browse sold-out events</a>
      </div>

      @if (loading) {
        <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
      } @else if (entries.length === 0) {
        <div class="surface empty-state">
          <i class="bi bi-hourglass"></i>
          You are not on any waiting lists.
          <div class="mt-2 muted small">Sold-out events have a "Join waiting list" option.</div>
        </div>
      } @else {
        <div class="row g-4">
          @for (entry of entries; track entry.id) {
            <div class="col-lg-6">
              <div class="surface p-4 h-100">
                <div class="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <div class="event-meta mb-1">
                      <span><i class="bi bi-calendar3 me-1"></i>{{ entry.eventDate | date: 'dd MMM yyyy, h:mm a' }}</span>
                    </div>
                    <h5 class="fw-bold mb-0">{{ entry.eventName }}</h5>
                  </div>
                  <span class="status-badge" [class]="'status-' + entry.status.toLowerCase()">{{ entry.status }}</span>
                </div>

                <div class="d-flex align-items-center gap-3 my-3">
                  <div class="position-circle">{{ entry.status === 'Waiting' || entry.status === 'Notified' ? entry.position : '—' }}</div>
                  <div class="small">
                    <div class="muted">Your position</div>
                    <div class="fw-semibold">{{ entry.seatsRequested }} seat{{ entry.seatsRequested > 1 ? 's' : '' }} requested · {{ entry.sectionPreference || 'Any section' }}</div>
                    <div class="muted">Joined {{ entry.joinedAt | date: 'dd MMM, h:mm a' }}</div>
                  </div>
                </div>

                @if (entry.status === 'Notified') {
                  <div class="alert alert-success small py-2">
                    <i class="bi bi-bell-fill me-1"></i>
                    Seats are available! Claim before
                    <strong>{{ entry.claimExpiresAt | date: 'h:mm a' }}</strong> ({{ remaining(entry) }}).
                  </div>
                } @else if (entry.status === 'Waiting') {
                  <div class="alert alert-warning small py-2">
                    <i class="bi bi-hourglass-split me-1"></i>
                    Waiting for seats to be released. You will get an email and SMS when it is your turn.
                  </div>
                } @else if (entry.status === 'Expired') {
                  <div class="alert alert-secondary small py-2">The claim window expired. Join again to regain your place.</div>
                } @else if (entry.status === 'Converted') {
                  <div class="alert alert-info small py-2">You claimed this offer. Check My tickets for the booking.</div>
                }

                <div class="d-flex gap-2">
                  @if (entry.status === 'Notified') {
                    <button class="btn btn-primary flex-grow-1" [disabled]="claimingId !== null" (click)="claim(entry)">
                      <i class="bi bi-ticket-perforated me-1"></i> Claim seats now
                    </button>
                  }
                  @if (entry.status === 'Notified' || entry.status === 'Waiting') {
                    <button class="btn btn-outline-secondary" (click)="leave(entry)">Leave</button>
                  }
                  @if (entry.status === 'Converted' && entry.offeredBookingId) {
                    <a class="btn btn-outline-primary flex-grow-1" routerLink="/my-tickets">View booking</a>
                  }
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .position-circle {
        width: 54px;
        height: 54px;
        border-radius: 50%;
        background: var(--brand-soft);
        color: var(--brand-dark);
        font-weight: 800;
        font-size: 1.2rem;
        display: grid;
        place-items: center;
      }
    `,
  ],
})
export class WaitlistPage implements OnInit, OnDestroy {
  readonly api = inject(ApiService);
  private toast = inject(ToastService);

  entries: WaitlistEntry[] = [];
  loading = true;
  claimingId: number | null = null;
  private timer: any;

  ngOnInit() {
    this.load();
    this.timer = setInterval(() => this.load(false), 20000);
  }

  ngOnDestroy() {
    clearInterval(this.timer);
  }

  load(showSpinner = true) {
    if (showSpinner) this.loading = true;
    this.api.get<WaitlistEntry[]>('waitlist/my').subscribe({
      next: (entries) => {
        this.entries = entries;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  remaining(entry: WaitlistEntry): string {
    if (!entry.claimExpiresAt) return '';
    const diff = Math.max(0, Math.floor((new Date(entry.claimExpiresAt).getTime() - Date.now()) / 1000));
    return `${Math.floor(diff / 60)}m ${diff % 60}s left`;
  }

  claim(entry: WaitlistEntry) {
    this.claimingId = entry.id;
    this.api.post(`waitlist/${entry.id}/claim`).subscribe({
      next: () => {
        this.claimingId = null;
        this.toast.success('Seats reserved. Complete payment from My tickets before the hold expires.');
        this.load();
      },
      error: (error) => {
        this.claimingId = null;
        this.toast.error(this.api.errorMessage(error));
        this.load();
      },
    });
  }

  leave(entry: WaitlistEntry) {
    this.api.delete(`waitlist/${entry.id}`).subscribe({
      next: () => {
        this.toast.info('You left the waiting list.');
        this.load();
      },
      error: (error) => this.toast.error(this.api.errorMessage(error)),
    });
  }
}
