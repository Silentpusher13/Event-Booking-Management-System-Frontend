import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { Attendee, EventSummary, ScanResult } from '../core/models';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-org-checkin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      <div>
        <h1 class="page-title">Event-day check-in</h1>
        <p class="page-sub">Scan signed QR tickets, prevent duplicate entry and record attendance.</p>
      </div>
      <button class="btn btn-outline-primary" [disabled]="!eventId" (click)="downloadAttendance()">
        <i class="bi bi-download me-1"></i>Attendance CSV
      </button>
    </div>

    <div class="surface p-3 mb-4">
      <div class="row g-2">
        <div class="col-md-6">
          <label class="form-label">Event</label>
          <select class="form-select" [(ngModel)]="eventId" (ngModelChange)="onEventChange()">
            <option [ngValue]="null">Select event…</option>
            @for (event of events; track event.eventId) {
              <option [ngValue]="event.eventId">{{ event.eventName }}</option>
            }
          </select>
        </div>
        <div class="col-md-3">
          <label class="form-label">Gate</label>
          <input class="form-control" [(ngModel)]="gate" placeholder="Gate A" />
        </div>
        <div class="col-md-3 d-flex align-items-end">
          <button class="btn btn-outline-secondary w-100" (click)="loadAll()"><i class="bi bi-arrow-clockwise me-1"></i>Refresh</button>
        </div>
      </div>
    </div>

    @if (!eventId) {
      <div class="surface empty-state"><i class="bi bi-qr-code-scan"></i> Select an event to start checking in attendees.</div>
    } @else {
      <div class="row g-4">
        <div class="col-lg-5">
          <div class="surface p-4">
            <h6 class="fw-bold mb-1"><i class="bi bi-qr-code-scan text-brand me-2"></i>Scan a ticket</h6>
            <p class="muted small">
              Focus the field and scan with a USB/Bluetooth QR reader, or paste the ticket code.
            </p>

            <form (ngSubmit)="scan()" class="d-flex gap-2">
              <input
                #scanInput
                class="form-control mono"
                [(ngModel)]="ticketCode"
                name="ticketCode"
                placeholder="EBMS.…"
                autocomplete="off"
              />
              <button class="btn btn-primary text-nowrap" type="submit" [disabled]="scanning">Check in</button>
            </form>

            @if (result) {
              <div class="result-card mt-3" [class]="'result-' + result.result.toLowerCase()">
                <div class="d-flex align-items-center gap-2 mb-1">
                  <i class="bi" [class]="resultIcon"></i>
                  <strong>{{ result.result }}</strong>
                  <span class="ms-auto small opacity-75">{{ result.scannedAt | date: 'h:mm:ss a' }}</span>
                </div>
                <div class="small">{{ result.message }}</div>
                @if (result.customerName) {
                  <div class="small mt-1">{{ result.customerName }} · {{ result.seats }} seat(s) · {{ result.seatList }}</div>
                }
              </div>
            }

            <div class="row g-3 mt-4">
              <div class="col-6">
                <div class="stat-card"><div class="stat-label">Bookings</div><div class="stat-value">{{ attendees.length }}</div></div>
              </div>
              <div class="col-6">
                <div class="stat-card"><div class="stat-label">Checked in</div><div class="stat-value">{{ checkedIn }}</div></div>
              </div>
            </div>
          </div>

          <div class="surface p-4 mt-4">
            <h6 class="fw-bold mb-3">Recent scans</h6>
            @if (scans.length === 0) {
              <div class="muted small">No scans yet.</div>
            } @else {
              <div class="d-flex flex-column gap-2" style="max-height: 320px; overflow:auto">
                @for (scan of scans; track $index) {
                  <div class="d-flex justify-content-between align-items-start small border-bottom pb-2">
                    <div>
                      <span class="status-badge" [class]="'status-' + scan.result.toLowerCase()">{{ scan.result }}</span>
                      <div class="muted mt-1">{{ scan.message }}</div>
                    </div>
                    <span class="muted text-nowrap ms-2">{{ scan.scannedAt | date: 'h:mm a' }}</span>
                  </div>
                }
              </div>
            }
          </div>
        </div>

        <div class="col-lg-7">
          <div class="surface">
            <div class="d-flex flex-wrap justify-content-between align-items-center p-4 pb-2 gap-2">
              <h6 class="fw-bold mb-0">Attendees</h6>
              <select class="form-select form-select-sm w-auto" [(ngModel)]="filter">
                <option value="all">All</option>
                <option value="in">Checked in</option>
                <option value="out">Not yet</option>
              </select>
            </div>
            <div class="table-responsive">
              <table class="table table-modern">
                <thead><tr><th>Booking</th><th>Customer</th><th>Seats</th><th>Status</th><th>Checked in</th></tr></thead>
                <tbody>
                  @for (attendee of visibleAttendees; track attendee.bookingId) {
                    <tr>
                      <td class="small fw-semibold code-cell">{{ attendee.bookingCode }}</td>
                      <td class="small">
                        <div>{{ attendee.customerName }}</div>
                        <div class="muted">{{ attendee.customerEmail }}</div>
                      </td>
                      <td class="small">{{ attendee.numberOfSeats }}<div class="muted" style="font-size:.7rem">{{ attendee.seatList }}</div></td>
                      <td><span class="status-badge" [class]="attendee.checkedIn ? 'status-valid' : 'status-pending'">
                        {{ attendee.checkedIn ? 'Checked in' : 'Expected' }}
                      </span></td>
                      <td class="small">{{ attendee.checkedInAt ? (attendee.checkedInAt | date: 'h:mm a') : '—' }}</td>
                    </tr>
                  } @empty {
                    <tr><td colspan="5" class="text-center muted py-4">No confirmed bookings for this event.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .result-card {
        border-radius: 14px;
        padding: 0.85rem 1rem;
        border: 1px solid var(--line);
      }
      .result-valid {
        background: #ecfdf5;
        border-color: #a7f3d0;
        color: #065f46;
      }
      .result-duplicate {
        background: #fffbeb;
        border-color: #fcd34d;
        color: #92400e;
      }
      .result-invalid,
      .result-cancelled,
      .result-wrongevent {
        background: #fef2f2;
        border-color: #fecaca;
        color: #991b1b;
      }
    `,
  ],
})
export class OrgCheckIn implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  @ViewChild('scanInput') scanInput?: ElementRef<HTMLInputElement>;

  events: EventSummary[] = [];
  eventId: number | null = null;
  gate = 'Gate A';
  ticketCode = '';
  scanning = false;
  result: ScanResult | null = null;
  scans: ScanResult[] = [];
  attendees: Attendee[] = [];
  filter: 'all' | 'in' | 'out' = 'all';

  ngOnInit() {
    this.api.get<EventSummary[]>('organizer/events').subscribe({ next: (events) => (this.events = events) });
  }

  get checkedIn(): number {
    return this.attendees.filter((a) => a.checkedIn).length;
  }

  get visibleAttendees(): Attendee[] {
    if (this.filter === 'in') return this.attendees.filter((a) => a.checkedIn);
    if (this.filter === 'out') return this.attendees.filter((a) => !a.checkedIn);
    return this.attendees;
  }

  get resultIcon(): string {
    switch (this.result?.result) {
      case 'Valid': return 'bi-check-circle-fill';
      case 'Duplicate': return 'bi-exclamation-triangle-fill';
      default: return 'bi-x-circle-fill';
    }
  }

  onEventChange() {
    this.result = null;
    this.loadAll();
  }

  loadAll() {
    if (!this.eventId) return;
    this.api.get<Attendee[]>(`organizer/events/${this.eventId}/attendees`).subscribe({
      next: (attendees) => (this.attendees = attendees),
      error: (error) => this.toast.error(this.api.errorMessage(error)),
    });
    this.api.get<ScanResult[]>(`organizer/events/${this.eventId}/scans`).subscribe({
      next: (scans) => (this.scans = scans),
      error: () => undefined,
    });
  }

  scan() {
    if (!this.ticketCode.trim() || !this.eventId) return;
    this.scanning = true;
    this.api
      .post<ScanResult>('organizer/checkin/scan', {
        ticketCode: this.ticketCode.trim(),
        gate: this.gate,
        eventId: this.eventId,
      })
      .subscribe({
        next: (result) => {
          this.scanning = false;
          this.result = result;
          if (result.result === 'Valid') {
            this.toast.success(`Checked in: ${result.customerName}`);
            this.loadAll();
          } else if (result.result === 'Duplicate') {
            this.toast.error('Duplicate ticket — already scanned.');
          } else {
            this.toast.error(result.message);
          }
          this.loadAll();
          this.ticketCode = '';
          setTimeout(() => this.scanInput?.nativeElement.focus(), 0);
        },
        error: (error) => {
          this.scanning = false;
          this.toast.error(this.api.errorMessage(error));
        },
      });
  }

  downloadAttendance() {
    if (!this.eventId) return;
    this.api.download(`organizer/events/${this.eventId}/attendance.csv`).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `attendance-event-${this.eventId}.csv`;
        link.click();
        URL.revokeObjectURL(url);
      },
      error: (error) => this.toast.error(this.api.errorMessage(error)),
    });
  }
}
