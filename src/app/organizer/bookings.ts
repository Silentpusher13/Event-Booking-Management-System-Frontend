import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../core/api.service';
import { Booking, EventSummary } from '../core/models';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-org-bookings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      <div>
        <h1 class="page-title">Bookings & seats</h1>
        <p class="page-sub">Monitor inventory, view customer details and approve manual booking requests.</p>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-primary" [disabled]="!eventId" (click)="openSeatMonitor()">
          <i class="bi bi-grid-3x3-gap me-1"></i>Seat monitor
        </button>
        <button class="btn btn-primary" (click)="openManual()"><i class="bi bi-plus-lg me-1"></i>Manual booking</button>
      </div>
    </div>

    <div class="surface p-3 mb-4 d-flex flex-wrap gap-2 align-items-center">
      <select class="form-select form-select-sm w-auto" [(ngModel)]="eventId" (ngModelChange)="load()">
        <option [ngValue]="null">All events</option>
        @for (event of events; track event.eventId) {
          <option [ngValue]="event.eventId">{{ event.eventName }}</option>
        }
      </select>
      <select class="form-select form-select-sm w-auto" [(ngModel)]="status" (ngModelChange)="load()">
        <option value="">All statuses</option>
        <option value="Confirmed">Confirmed</option>
        <option value="PendingApproval">Pending approval</option>
        <option value="PendingPayment">Seat hold</option>
        <option value="Cancelled">Cancelled</option>
        <option value="Refunded">Refunded</option>
        <option value="Expired">Expired</option>
      </select>
      <input class="form-control form-control-sm w-auto" placeholder="Search code/customer" [(ngModel)]="search" />
      <span class="ms-auto muted small">{{ filtered.length }} booking(s)</span>
    </div>

    @if (loading) {
      <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
    } @else {
      <div class="surface">
        <div class="table-responsive">
          <table class="table table-modern">
            <thead>
              <tr><th>Booking</th><th>Customer</th><th>Event</th><th>Seats</th><th>Status</th><th>Payment</th><th>Booked</th><th class="text-end">Actions</th></tr>
            </thead>
            <tbody>
              @for (booking of filtered; track booking.id) {
                <tr>
                  <td>
                    <div class="fw-semibold code-cell">{{ booking.bookingCode }}</div>
                    <div class="muted small">{{ booking.channel }}</div>
                  </td>
                  <td>
                    <div class="fw-semibold small">{{ booking.customerName }}</div>
                    <div class="muted small">{{ booking.customerEmail }}</div>
                  </td>
                  <td class="small">{{ booking.eventName }}</td>
                  <td class="small">
                    <div>{{ booking.numberOfSeats }} seat(s)</div>
                    <div class="muted" style="font-size:.72rem">{{ booking.seatList }}</div>
                  </td>
                  <td><span class="status-badge" [class]="'status-' + booking.status.toLowerCase()">{{ booking.status }}</span></td>
                  <td class="small">
                    <div>Paid ৳{{ booking.amountPaid | number: '1.0-0' }}</div>
                    @if (booking.amountDue > 0) {
                      <div class="text-danger">Due ৳{{ booking.amountDue | number: '1.0-0' }}</div>
                    }
                  </td>
                  <td class="small">{{ booking.bookingDate | date: 'dd MMM, h:mm a' }}</td>
                  <td class="text-end" style="min-width:190px">
                    <button class="btn btn-sm btn-outline-secondary" (click)="view(booking)">Details</button>
                    @if (booking.status === 'PendingApproval') {
                      <button class="btn btn-sm btn-success ms-1" (click)="openReview(booking, true)">Approve</button>
                      <button class="btn btn-sm btn-outline-danger ms-1" (click)="openReview(booking, false)">Reject</button>
                    }
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="8" class="text-center muted py-5">No bookings match these filters.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }

    <!-- detail -->
    @if (selected) {
      <div class="modal-backdrop-custom" (click)="selected = null"></div>
      <div class="modal-panel">
        <div class="d-flex justify-content-between align-items-start mb-3">
          <div>
            <h5 class="fw-bold mb-0">{{ selected.bookingCode }}</h5>
            <div class="muted small">{{ selected.eventName }}</div>
          </div>
          <button class="btn-close" (click)="selected = null"></button>
        </div>

        <div class="row g-3 small">
          <div class="col-6"><div class="muted">Customer</div><div class="fw-semibold">{{ selected.customerName }}</div><div>{{ selected.customerEmail }}</div></div>
          <div class="col-6"><div class="muted">Status</div><span class="status-badge" [class]="'status-' + selected.status.toLowerCase()">{{ selected.status }}</span></div>
          <div class="col-6"><div class="muted">Event date</div><div>{{ selected.eventDate | date: 'dd MMM yyyy, h:mm a' }}</div></div>
          <div class="col-6"><div class="muted">Booked</div><div>{{ selected.bookingDate | date: 'dd MMM yyyy, h:mm a' }}</div></div>
          <div class="col-12"><div class="muted">Seats</div><div class="fw-semibold">{{ selected.seatList }}</div></div>
          <div class="col-4"><div class="muted">Total</div><div>৳{{ selected.totalAmount | number: '1.0-2' }}</div></div>
          <div class="col-4"><div class="muted">Paid</div><div>৳{{ selected.amountPaid | number: '1.0-2' }}</div></div>
          <div class="col-4"><div class="muted">Due</div><div>৳{{ selected.amountDue | number: '1.0-2' }}</div></div>
          @if (selected.ticketCode) {
            <div class="col-12"><div class="muted">Ticket code</div><div class="mono">{{ selected.ticketCode }}</div></div>
          }
          @if (selected.checkedIn) {
            <div class="col-12"><span class="badge bg-success">Checked in {{ selected.checkedInAt | date: 'dd MMM, h:mm a' }}</span></div>
          }
          @if (selected.notes) {
            <div class="col-12"><div class="muted">Notes</div><div>{{ selected.notes }}</div></div>
          }
        </div>

        @if (selected.status === 'PendingApproval') {
          <div class="d-flex gap-2 mt-4">
            <button class="btn btn-outline-danger flex-grow-1" (click)="openReview(selected!, false)">Reject</button>
            <button class="btn btn-success flex-grow-1" (click)="openReview(selected, true)">Approve booking</button>
          </div>
        }
      </div>
    }

    <!-- manual booking -->
    @if (manualOpen) {
      <div class="modal-backdrop-custom" (click)="manualOpen = false"></div>
      <div class="modal-panel">
        <div class="d-flex justify-content-between align-items-start mb-2">
          <div>
            <h5 class="fw-bold mb-0">Manual booking request</h5>
            <div class="muted small">For phone or cash sales. The customer is notified immediately.</div>
          </div>
          <button class="btn-close" (click)="manualOpen = false"></button>
        </div>

        <label class="form-label">Event</label>
        <select class="form-select mb-3" [(ngModel)]="manual.eventId">
          <option [ngValue]="null">Select event</option>
          @for (event of events; track event.eventId) {
            <option [ngValue]="event.eventId">{{ event.eventName }} — {{ event.availableSeats }} seats left</option>
          }
        </select>

        <label class="form-label">Customer email</label>
        <input class="form-control mb-3" [(ngModel)]="manual.customerEmail" placeholder="customer@example.com" />

        <div class="row g-2">
          <div class="col-5">
            <label class="form-label">Seats</label>
            <input type="number" class="form-control" min="1" max="20" [(ngModel)]="manual.numberOfSeats" />
          </div>
          <div class="col-7">
            <label class="form-label">Preferred section</label>
            <input class="form-control" [(ngModel)]="manual.sectionPreference" placeholder="Any / VIP / Standard" />
          </div>
        </div>

        <label class="form-label mt-3">Notes (optional)</label>
        <textarea class="form-control mb-3" rows="2" [(ngModel)]="manual.notes"></textarea>

        @if (manualError) { <div class="alert alert-danger small py-2">{{ manualError }}</div> }

        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary flex-grow-1" (click)="manualOpen = false">Cancel</button>
          <button class="btn btn-primary flex-grow-1" [disabled]="saving" (click)="createManual()">
            {{ saving ? 'Creating…' : 'Create request' }}
          </button>
        </div>
      </div>
    }

    <!-- review -->
    @if (reviewTarget) {
      <div class="modal-backdrop-custom" (click)="reviewTarget = null"></div>
      <div class="modal-panel">
        <h5 class="fw-bold">{{ reviewApprove ? 'Approve booking' : 'Reject booking' }}</h5>
        <p class="muted small">{{ reviewTarget.bookingCode }} · {{ reviewTarget.customerName }} · {{ reviewTarget.seatList }}</p>

        @if (reviewApprove) {
          <div class="form-check form-switch mb-3">
            <input class="form-check-input" type="checkbox" id="markPaid" [(ngModel)]="markPaid" />
            <label class="form-check-label" for="markPaid">Mark as paid in cash (৳{{ reviewTarget.totalAmount | number: '1.0-2' }})</label>
          </div>
        }

        <label class="form-label">Review note</label>
        <textarea class="form-control mb-3" rows="2" [(ngModel)]="reviewNotes"></textarea>

        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary flex-grow-1" (click)="reviewTarget = null">Cancel</button>
          <button class="btn flex-grow-1" [class.btn-success]="reviewApprove" [class.btn-danger]="!reviewApprove"
            [disabled]="saving" (click)="submitReview()">
            {{ reviewApprove ? 'Approve & confirm' : 'Reject request' }}
          </button>
        </div>
      </div>
    }

    <!-- seat monitor -->
    @if (seatData) {
      <div class="modal-backdrop-custom" (click)="seatData = null"></div>
      <div class="modal-panel modal-wide">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h5 class="fw-bold mb-0">Seat monitor</h5>
            <div class="muted small">{{ seatData.eventId }} · {{ seatData.totalSeats }} seats</div>
          </div>
          <button class="btn-close" (click)="seatData = null"></button>
        </div>
        <div class="d-flex flex-wrap gap-2 mb-3">
          @for (s of seatData.sections; track s.Section) {
            <div class="surface-flat px-3 py-2 small">
              <strong>{{ s.Section }}</strong> · {{ s.Available }} free
              <span class="muted">/ {{ s.Booked }} booked / {{ s.Held }} held</span>
            </div>
          }
        </div>
        <div class="seat-grid">
          @for (row of seatRows; track row.label) {
            <div class="seat-row">
              <span class="seat-row-label">{{ row.label }}</span>
              @for (seat of row.seats; track seat.SeatId) {
                <span class="seat" [class]="seat.Status.toLowerCase()" [title]="seat.Section + ' ' + seat.RowLabel + seat.SeatNumber + ' · ' + seat.Status + (seat.CustomerName ? ' · ' + seat.CustomerName : '')">
                  {{ seat.SeatNumber }}
                </span>
              }
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class OrgBookings implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);

  events: EventSummary[] = [];
  bookings: Booking[] = [];
  loading = true;
  eventId: number | null = null;
  status = '';
  search = '';

  selected: Booking | null = null;

  manualOpen = false;
  manualError = '';
  saving = false;
  manual = { eventId: null as number | null, customerEmail: '', numberOfSeats: 2, sectionPreference: '', notes: '' };

  reviewTarget: Booking | null = null;
  reviewApprove = true;
  markPaid = false;
  reviewNotes = '';

  seatData: any = null;

  ngOnInit() {
    const eventParam = Number(this.route.snapshot.queryParamMap.get('eventId'));
    if (eventParam) this.eventId = eventParam;

    this.api.get<EventSummary[]>('organizer/events').subscribe({ next: (events) => (this.events = events) });
    this.load();
  }

  load() {
    this.loading = true;
    this.api
      .get<Booking[]>('organizer/bookings', { eventId: this.eventId ?? undefined, status: this.status || undefined })
      .subscribe({
        next: (bookings) => {
          this.bookings = bookings;
          this.loading = false;
        },
        error: (error) => {
          this.toast.error(this.api.errorMessage(error));
          this.loading = false;
        },
      });
  }

  get filtered(): Booking[] {
    const term = this.search.trim().toLowerCase();
    if (!term) return this.bookings;
    return this.bookings.filter(
      (b) =>
        b.bookingCode.toLowerCase().includes(term) ||
        b.customerName.toLowerCase().includes(term) ||
        b.customerEmail.toLowerCase().includes(term)
    );
  }

  view(booking: Booking) {
    this.selected = booking;
  }

  openManual() {
    this.manualOpen = true;
    this.manualError = '';
    this.manual = { eventId: this.eventId, customerEmail: '', numberOfSeats: 2, sectionPreference: '', notes: '' };
  }

  createManual() {
    if (!this.manual.eventId || !this.manual.customerEmail) {
      this.manualError = 'Choose an event and enter the customer email.';
      return;
    }
    this.saving = true;
    this.api
      .post('organizer/bookings/manual', {
        eventId: this.manual.eventId,
        customerEmail: this.manual.customerEmail,
        numberOfSeats: Number(this.manual.numberOfSeats),
        sectionPreference: this.manual.sectionPreference || null,
        notes: this.manual.notes || null,
      })
      .subscribe({
        next: () => {
          this.saving = false;
          this.manualOpen = false;
          this.toast.success('Manual booking created and awaiting approval.');
          this.load();
        },
        error: (error) => {
          this.saving = false;
          this.manualError = this.api.errorMessage(error);
        },
      });
  }

  openReview(booking: Booking, approve: boolean) {
    if (!booking) return;
    this.reviewTarget = booking;
    this.reviewApprove = approve;
    this.markPaid = approve;
    this.reviewNotes = approve ? 'Approved by organizer.' : 'Rejected by organizer.';
    this.selected = null;
  }

  submitReview() {
    if (!this.reviewTarget) return;
    this.saving = true;
    const path = `organizer/bookings/${this.reviewTarget.id}/${this.reviewApprove ? 'approve' : 'reject'}`;
    const request = this.reviewApprove
      ? this.api.post(`${path}?markPaid=${this.markPaid}`, { approve: true, notes: this.reviewNotes })
      : this.api.post(path, { approve: false, notes: this.reviewNotes });

    request.subscribe({
      next: () => {
        this.saving = false;
        this.reviewTarget = null;
        this.toast.success(this.reviewApprove ? 'Booking confirmed.' : 'Booking request rejected.');
        this.load();
      },
      error: (error) => {
        this.saving = false;
        this.toast.error(this.api.errorMessage(error));
      },
    });
  }

  openSeatMonitor() {
    if (!this.eventId) return;
    this.api.get<any>(`organizer/events/${this.eventId}/seats`).subscribe({
      next: (data) => (this.seatData = data),
      error: (error) => this.toast.error(this.api.errorMessage(error)),
    });
  }

  get seatRows(): { label: string; seats: any[] }[] {
    if (!this.seatData?.seats) return [];
    const map = new Map<string, any[]>();
    for (const seat of this.seatData.seats) {
      if (!map.has(seat.RowLabel)) map.set(seat.RowLabel, []);
      map.get(seat.RowLabel)!.push(seat);
    }
    return Array.from(map.entries()).map(([label, seats]) => ({
      label,
      seats: seats.sort((a: any, b: any) => a.SeatNumber - b.SeatNumber),
    }));
  }
}
