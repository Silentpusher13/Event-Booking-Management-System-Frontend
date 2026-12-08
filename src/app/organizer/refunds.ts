import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { CancellationRequest, EventSummary, RefundItem } from '../core/models';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-org-refunds',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      <div>
        <h1 class="page-title">Cancellations & refunds</h1>
        <p class="page-sub">Review cancellation requests, approve or reject them and process approved refunds.</p>
      </div>
      <button class="btn btn-outline-primary" (click)="loadAll()"><i class="bi bi-arrow-clockwise me-1"></i>Refresh</button>
    </div>

    <div class="row g-3 mb-4">
      <div class="col-6 col-lg-3"><div class="stat-card"><div class="stat-label">Pending requests</div><div class="stat-value">{{ pendingRequests }}</div></div></div>
      <div class="col-6 col-lg-3"><div class="stat-card"><div class="stat-label">Awaiting payout</div><div class="stat-value">{{ awaitingPayout }}</div></div></div>
      <div class="col-6 col-lg-3"><div class="stat-card"><div class="stat-label">Approved value</div><div class="stat-value">৳{{ approvedValue | number: '1.0-0' }}</div></div></div>
      <div class="col-6 col-lg-3"><div class="stat-card"><div class="stat-label">Processed</div><div class="stat-value">৳{{ processedValue | number: '1.0-0' }}</div></div></div>
    </div>

    <div class="surface p-3 mb-4 d-flex flex-wrap gap-2 align-items-center">
      <select class="form-select form-select-sm w-auto" [(ngModel)]="eventId" (ngModelChange)="loadAll()">
        <option [ngValue]="null">All events</option>
        @for (event of events; track event.eventId) { <option [ngValue]="event.eventId">{{ event.eventName }}</option> }
      </select>
      <select class="form-select form-select-sm w-auto" [(ngModel)]="statusFilter" (ngModelChange)="loadAll()">
        <option value="">All statuses</option>
        <option value="Pending">Pending</option>
        <option value="Approved">Approved</option>
        <option value="Rejected">Rejected</option>
        <option value="Processed">Processed</option>
      </select>
      <ul class="nav nav-tabs ms-auto border-0">
        <li class="nav-item"><button class="nav-link" [class.active]="tab === 'requests'" (click)="tab = 'requests'">Cancellation requests</button></li>
        <li class="nav-item"><button class="nav-link" [class.active]="tab === 'refunds'" (click)="tab = 'refunds'">Refunds</button></li>
      </ul>
    </div>

    @if (loading) {
      <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
    } @else if (tab === 'requests') {
      <div class="surface">
        <div class="table-responsive">
          <table class="table table-modern">
            <thead><tr><th>Booking</th><th>Customer</th><th>Event</th><th>Refund</th><th>Status</th><th>Requested</th><th class="text-end">Actions</th></tr></thead>
            <tbody>
              @for (request of requests; track request.id) {
                <tr>
                  <td><div class="fw-semibold small code-cell">{{ request.bookingCode }}</div><div class="muted small">{{ request.numberOfSeats }} seat(s)</div></td>
                  <td><div class="small fw-semibold">{{ request.customerName }}</div><div class="muted small">{{ request.customerEmail }}</div></td>
                  <td class="small">{{ request.eventName }}<div class="muted small">{{ request.reason }}</div></td>
                  <td class="small">
                    <div class="fw-semibold">৳{{ request.refundAmount | number: '1.0-2' }} ({{ request.refundPercent }}%)</div>
                    <div class="muted">Fee ৳{{ request.cancellationFee | number: '1.0-2' }}</div>
                  </td>
                  <td><span class="status-badge" [class]="'status-' + request.status.toLowerCase()">{{ request.status }}</span></td>
                  <td class="small">{{ request.requestedAt | date: 'dd MMM, h:mm a' }}</td>
                  <td class="text-end text-nowrap" style="min-width:150px">
                    @if (request.status === 'Pending') {
                      <button class="btn btn-sm btn-success me-1" (click)="openReview(request, true)">Approve</button>
                      <button class="btn btn-sm btn-outline-danger" (click)="openReview(request, false)">Reject</button>
                    } @else if (request.reviewNotes) {
                      <span class="muted small">{{ request.reviewNotes }}</span>
                    }
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="7" class="text-center muted py-5">No cancellation requests.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    } @else {
      <div class="surface">
        <div class="table-responsive">
          <table class="table table-modern">
            <thead><tr><th>Booking</th><th>Customer</th><th>Event</th><th>Refund</th><th>Status</th><th>Processed</th><th class="text-end">Actions</th></tr></thead>
            <tbody>
              @for (refund of refunds; track refund.refundId) {
                <tr>
                  <td><div class="fw-semibold small code-cell">{{ refund.bookingCode }}</div><div class="muted small">Paid ৳{{ refund.amountPaid | number: '1.0-0' }}</div></td>
                  <td><div class="small fw-semibold">{{ refund.customerName }}</div><div class="muted small">{{ refund.customerEmail }}</div></td>
                  <td class="small">{{ refund.eventName }}<div class="muted small">{{ refund.reason }}</div></td>
                  <td class="small fw-semibold">৳{{ refund.refundAmount | number: '1.0-2' }} ({{ refund.refundPercent }}%)</td>
                  <td><span class="status-badge" [class]="'status-' + refund.status.toLowerCase()">{{ refund.status }}</span></td>
                  <td class="small">
                    @if (refund.processedAt) {
                      {{ refund.processedAt | date: 'dd MMM, h:mm a' }}
                      <div class="mono muted">{{ refund.transactionRef }}</div>
                    } @else { — }
                  </td>
                  <td class="text-end">
                    @if (refund.status === 'Approved' || refund.status === 'Processing') {
                      <button class="btn btn-sm btn-primary" (click)="process(refund)"><i class="bi bi-credit-card me-1"></i>Process refund</button>
                    } @else if (refund.status === 'Pending') {
                      <span class="muted small">Awaiting approval</span>
                    }
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="7" class="text-center muted py-5">No refunds.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }

    @if (reviewTarget) {
      <div class="modal-backdrop-custom" (click)="reviewTarget = null"></div>
      <div class="modal-panel">
        <h5 class="fw-bold">{{ approve ? 'Approve cancellation' : 'Reject cancellation' }}</h5>
        <p class="muted small">
          {{ reviewTarget.bookingCode }} · {{ reviewTarget.customerName }} ·
          refund ৳{{ reviewTarget.refundAmount | number: '1.0-2' }} ({{ reviewTarget.refundPercent }}%)
        </p>
        <div class="alert small py-2" [class.alert-success]="approve" [class.alert-danger]="!approve">
          {{ approve
            ? 'Approving cancels the booking, releases the seats to the waiting list and moves the refund to Approved.'
            : 'Rejecting keeps the booking confirmed and closes the refund as Rejected.' }}
        </div>
        <label class="form-label">Review note</label>
        <textarea class="form-control mb-3" rows="2" [(ngModel)]="reviewNotes"></textarea>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary flex-grow-1" (click)="reviewTarget = null">Cancel</button>
          <button class="btn flex-grow-1" [class.btn-success]="approve" [class.btn-danger]="!approve" [disabled]="saving" (click)="submitReview()">
            {{ approve ? 'Approve refund' : 'Reject request' }}
          </button>
        </div>
      </div>
    }
  `,
})
export class OrgRefunds implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  events: EventSummary[] = [];
  requests: CancellationRequest[] = [];
  refunds: RefundItem[] = [];
  loading = true;
  tab: 'requests' | 'refunds' = 'requests';
  eventId: number | null = null;
  statusFilter = '';

  reviewTarget: CancellationRequest | null = null;
  approve = true;
  reviewNotes = '';
  saving = false;

  get pendingRequests(): number {
    return this.requests.filter((r) => r.status === 'Pending').length;
  }

  get awaitingPayout(): number {
    return this.refunds.filter((r) => r.status === 'Approved' || r.status === 'Processing').length;
  }

  get approvedValue(): number {
    return this.refunds.filter((r) => r.status === 'Approved').reduce((sum, r) => sum + r.refundAmount, 0);
  }

  get processedValue(): number {
    return this.refunds.filter((r) => r.status === 'Processed').reduce((sum, r) => sum + r.refundAmount, 0);
  }

  ngOnInit() {
    this.api.get<EventSummary[]>('organizer/events').subscribe({ next: (events) => (this.events = events) });
    this.loadAll();
  }

  loadAll() {
    this.loading = true;
    const params = { eventId: this.eventId ?? undefined, status: this.statusFilter || undefined };

    this.api.get<CancellationRequest[]>('organizer/cancellations', params).subscribe({
      next: (requests) => {
        this.requests = requests;
        this.api.get<RefundItem[]>('organizer/refunds', params).subscribe({
          next: (refunds) => {
            this.refunds = refunds;
            this.loading = false;
          },
          error: () => (this.loading = false),
        });
      },
      error: (error) => {
        this.loading = false;
        this.toast.error(this.api.errorMessage(error));
      },
    });
  }

  openReview(request: CancellationRequest, approve: boolean) {
    this.reviewTarget = request;
    this.approve = approve;
    this.reviewNotes = approve ? 'Approved according to policy.' : 'Rejected by organizer.';
  }

  submitReview() {
    if (!this.reviewTarget) return;
    this.saving = true;
    const path = `organizer/cancellations/${this.reviewTarget.id}/${this.approve ? 'approve' : 'reject'}`;
    this.api.post(path, { approve: this.approve, notes: this.reviewNotes }).subscribe({
      next: () => {
        this.saving = false;
        this.reviewTarget = null;
        this.toast.success(this.approve ? 'Cancellation approved.' : 'Cancellation rejected.');
        this.loadAll();
      },
      error: (error) => {
        this.saving = false;
        this.toast.error(this.api.errorMessage(error));
      },
    });
  }

  process(refund: RefundItem) {
    if (!confirm(`Process a refund of ৳${refund.refundAmount.toFixed(2)} to ${refund.customerName}?`)) return;
    this.api.post(`organizer/refunds/${refund.refundId}/process`).subscribe({
      next: () => {
        this.toast.success('Refund processed and customer notified.');
        this.loadAll();
      },
      error: (error) => this.toast.error(this.api.errorMessage(error)),
    });
  }
}
