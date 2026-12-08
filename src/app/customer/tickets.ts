import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import QRCode from 'qrcode';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { Booking, CancellationPreview } from '../core/models';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-tickets',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container py-5">
      <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <div class="section-eyebrow">Your wallet</div>
          <h1 class="page-title">My tickets</h1>
          <p class="page-sub">E-tickets, payment balances, cancellations and refunds.</p>
        </div>
        <a class="btn btn-outline-primary" routerLink="/events"><i class="bi bi-plus-lg me-1"></i> Book another event</a>
      </div>

      <ul class="nav nav-tabs mb-4">
        <li class="nav-item"><button class="nav-link" [class.active]="tab === 'active'" (click)="tab = 'active'">Active</button></li>
        <li class="nav-item"><button class="nav-link" [class.active]="tab === 'past'" (click)="tab = 'past'">Past</button></li>
        <li class="nav-item"><button class="nav-link" [class.active]="tab === 'cancelled'" (click)="tab = 'cancelled'">Cancelled & refunds</button></li>
      </ul>

      @if (loading) {
        <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
      } @else if (filtered.length === 0) {
        <div class="surface empty-state">
          <i class="bi bi-ticket-perforated"></i>
          Nothing here yet.
          <div class="mt-3"><a class="btn btn-primary" routerLink="/events">Find an event</a></div>
        </div>
      } @else {
        <div class="row g-4">
          @for (booking of filtered; track booking.id) {
            <div class="col-lg-6">
              <div class="ticket h-100">
                <div class="ticket-head d-flex justify-content-between align-items-start">
                  <div>
                    <div class="small text-white-50">{{ booking.bookingCode }}</div>
                    <h5 class="fw-bold mb-1">{{ booking.eventName }}</h5>
                    <div class="small text-white-50">
                      <i class="bi bi-calendar3 me-1"></i>{{ booking.eventDate | date: 'EEE, dd MMM yyyy · h:mm a' }}
                    </div>
                  </div>
                  <span class="status-badge" [class]="statusClass(booking.status)">{{ booking.status }}</span>
                </div>

                <div class="p-3">
                  <div class="row g-2 small">
                    <div class="col-6">
                      <div class="muted">Seats</div>
                      <div class="fw-semibold">{{ booking.seatList }}</div>
                    </div>
                    <div class="col-6">
                      <div class="muted">Venue</div>
                      <div class="fw-semibold">{{ booking.eventLocation }}</div>
                    </div>
                    <div class="col-4">
                      <div class="muted">Total</div>
                      <div class="fw-semibold">৳{{ booking.totalAmount | number: '1.0-2' }}</div>
                    </div>
                    <div class="col-4">
                      <div class="muted">Paid</div>
                      <div class="fw-semibold text-success">৳{{ booking.amountPaid | number: '1.0-2' }}</div>
                    </div>
                    <div class="col-4">
                      <div class="muted">Due</div>
                      <div class="fw-semibold" [class.text-danger]="booking.amountDue > 0">৳{{ booking.amountDue | number: '1.0-2' }}</div>
                    </div>
                  </div>

                  @if (booking.status === 'Confirmed' && booking.ticketCode) {
                    <div class="ticket-cut my-3"></div>
                    <div class="d-flex gap-3 align-items-center">
                      <div class="qr-box">
                        <img [src]="qrFor(booking)" alt="Ticket QR code" />
                      </div>
                      <div class="small">
                        <div class="fw-semibold mb-1"><i class="bi bi-qr-code-scan text-brand me-1"></i>Scan at the gate</div>
                        <div class="muted mb-1">Show this QR code to the organizer. Each ticket can be scanned once.</div>
                        <div class="mono muted">{{ booking.ticketCode }}</div>
                        @if (booking.checkedIn) {
                          <span class="badge bg-success mt-2"><i class="bi bi-check2-circle me-1"></i>Checked in</span>
                        }
                      </div>
                    </div>
                  }

                  @if (booking.cancellation) {
                    <div class="alert alert-warning small mt-3 mb-0 py-2">
                      <strong>Cancellation {{ booking.cancellation.status.toLowerCase() }}</strong> ·
                      {{ booking.cancellation.refundPercent }}% refund
                      (৳{{ booking.cancellation.refundAmount | number: '1.0-2' }}).
                      @if (booking.refund) {
                        Refund status: <strong>{{ booking.refund.status }}</strong>
                        @if (booking.refund.transactionRef) { · {{ booking.refund.transactionRef }} }
                      }
                    </div>
                  }

                  <div class="d-flex flex-wrap gap-2 mt-3">
                    @if (booking.status === 'Confirmed' && booking.amountDue > 0) {
                      <button class="btn btn-sm btn-success" (click)="openPay(booking)">
                        <i class="bi bi-wallet2 me-1"></i> Pay balance
                      </button>
                    }
                    @if ((booking.status === 'Confirmed' || booking.status === 'PendingPayment') && !booking.cancellation) {
                      <button class="btn btn-sm btn-outline-danger" (click)="openCancel(booking)">
                        <i class="bi bi-x-circle me-1"></i> Cancel booking
                      </button>
                    }
                    @if (booking.status === 'PendingPayment') {
                      <span class="badge bg-warning text-dark align-self-center">
                        Hold until {{ booking.holdExpiresAt | date: 'h:mm a' }}
                      </span>
                    }
                  </div>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>

    <!-- cancel modal -->
    @if (cancelTarget) {
      <div class="modal-backdrop-custom" (click)="closeCancel()"></div>
      <div class="modal-panel">
        <div class="d-flex justify-content-between align-items-start mb-2">
          <h5 class="fw-bold mb-0">Cancel booking</h5>
          <button class="btn-close" (click)="closeCancel()"></button>
        </div>
        <p class="muted small mb-3">{{ cancelTarget.eventName }} · {{ cancelTarget.seatList }}</p>

        @if (previewLoading) {
          <div class="text-center py-4"><div class="spinner-border text-primary"></div></div>
        } @else if (preview) {
          <div class="surface-flat p-3 mb-3 small">
            <div class="d-flex justify-content-between mb-1"><span class="muted">Amount paid</span><strong>৳{{ preview.amountPaid | number: '1.0-2' }}</strong></div>
            <div class="d-flex justify-content-between mb-1"><span class="muted">Refund tier</span><strong>{{ preview.refundPercent }}%</strong></div>
            <div class="d-flex justify-content-between mb-1"><span class="muted">Refund</span><strong class="text-success">৳{{ preview.refundAmount | number: '1.0-2' }}</strong></div>
            <div class="d-flex justify-content-between"><span class="muted">Cancellation fee</span><strong>৳{{ preview.cancellationFee | number: '1.0-2' }}</strong></div>
          </div>
          <div class="alert py-2 small" [class.alert-danger]="!preview.canCancel" [class.alert-info]="preview.canCancel">
            {{ preview.message }}
          </div>
          @if (preview.canCancel) {
            <label class="form-label">Reason (optional)</label>
            <textarea class="form-control mb-3" rows="2" [(ngModel)]="cancelReason" placeholder="Tell the organizer why you are cancelling"></textarea>
          }
          <div class="d-flex gap-2">
            <button class="btn btn-outline-secondary flex-grow-1" (click)="closeCancel()">Keep booking</button>
            <button class="btn btn-danger flex-grow-1" [disabled]="!preview.canCancel || cancelling" (click)="confirmCancel()">
              {{ cancelling ? 'Submitting…' : 'Confirm cancellation' }}
            </button>
          </div>
        }
      </div>
    }

    <!-- pay balance modal -->
    @if (payTarget) {
      <div class="modal-backdrop-custom" (click)="closePay()"></div>
      <div class="modal-panel">
        <div class="d-flex justify-content-between align-items-start mb-2">
          <h5 class="fw-bold mb-0">Pay outstanding balance</h5>
          <button class="btn-close" (click)="closePay()"></button>
        </div>
        <p class="muted small">{{ payTarget.eventName }} · outstanding ৳{{ payTarget.amountDue | number: '1.0-2' }}</p>

        <label class="form-label">Payment method</label>
        <select class="form-select mb-3" [(ngModel)]="payMethod">
          <option value="bkash">bKash</option>
          <option value="nagad">Nagad</option>
          <option value="rocket">Rocket</option>
          <option value="card">Card</option>
          <option value="cash">Cash at counter</option>
        </select>

        @if (payMethod !== 'card' && payMethod !== 'cash') {
          <label class="form-label">Wallet number</label>
          <input class="form-control mb-3" maxlength="11" [(ngModel)]="payNumber" placeholder="01XXXXXXXXX" />
        }

        <label class="form-label">Amount</label>
        <div class="input-group mb-3">
          <span class="input-group-text">৳</span>
          <input type="number" class="form-control" [(ngModel)]="payAmount" [max]="payTarget.amountDue" />
        </div>

        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary flex-grow-1" (click)="closePay()">Cancel</button>
          <button class="btn btn-success flex-grow-1" [disabled]="paying" (click)="confirmPay()">
            {{ paying ? 'Processing…' : 'Pay now' }}
          </button>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .modal-backdrop-custom {
        position: fixed;
        inset: 0;
        background: rgba(17, 24, 39, 0.5);
        z-index: 1040;
      }
      .modal-panel {
        position: fixed;
        z-index: 1050;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: min(520px, calc(100vw - 32px));
        max-height: 90vh;
        overflow: auto;
        background: #fff;
        border-radius: 20px;
        padding: 1.4rem;
        box-shadow: var(--shadow-md);
      }
    `,
  ],
})
export class TicketsPage implements OnInit {
  readonly api = inject(ApiService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);

  bookings: Booking[] = [];
  loading = true;
  tab: 'active' | 'past' | 'cancelled' = 'active';
  private qrCache = new Map<number, string>();

  cancelTarget: Booking | null = null;
  preview: CancellationPreview | null = null;
  previewLoading = false;
  cancelling = false;
  cancelReason = '';

  payTarget: Booking | null = null;
  payMethod = 'bkash';
  payNumber = '';
  payAmount = 0;
  paying = false;

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.api.get<Booking[]>('bookings/my').subscribe({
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
    const now = Date.now();
    return this.bookings.filter((b) => {
      const isPast = new Date(b.eventDate).getTime() < now;
      if (this.tab === 'cancelled') return ['Cancelled', 'Refunded', 'Expired'].includes(b.status);
      if (this.tab === 'past') return isPast && !['Cancelled', 'Refunded', 'Expired'].includes(b.status);
      return !isPast && ['Confirmed', 'PendingPayment'].includes(b.status);
    });
  }

  statusClass(status: string): string {
    return 'status-' + status.toLowerCase();
  }

  qrFor(booking: Booking): string {
    if (!booking.ticketCode) return '';
    const cached = this.qrCache.get(booking.id);
    if (cached) return cached;

    const placeholder = '';
    QRCode.toDataURL(booking.ticketCode, { width: 260, margin: 1, errorCorrectionLevel: 'M' })
      .then((url) => {
        this.qrCache.set(booking.id, url);
        // Trigger change detection through a benign state update.
        this.bookings = [...this.bookings];
      })
      .catch(() => undefined);
    return placeholder;
  }

  openCancel(booking: Booking) {
    this.cancelTarget = booking;
    this.preview = null;
    this.previewLoading = true;
    this.cancelReason = '';
    this.api.get<CancellationPreview>(`bookings/${booking.id}/cancellation-preview`).subscribe({
      next: (preview) => {
        this.preview = preview;
        this.previewLoading = false;
      },
      error: (error) => {
        this.previewLoading = false;
        this.toast.error(this.api.errorMessage(error));
        this.closeCancel();
      },
    });
  }

  closeCancel() {
    this.cancelTarget = null;
    this.preview = null;
  }

  confirmCancel() {
    if (!this.cancelTarget || !this.preview?.canCancel) return;
    this.cancelling = true;
    this.api.post<Booking>(`bookings/${this.cancelTarget.id}/cancel`, { reason: this.cancelReason }).subscribe({
      next: (booking) => {
        this.cancelling = false;
        this.closeCancel();
        this.toast.success(
          booking.cancellation?.status === 'Approved'
            ? 'Booking cancelled and refund approved.'
            : 'Cancellation request submitted for organizer review.'
        );
        this.load();
      },
      error: (error) => {
        this.cancelling = false;
        this.toast.error(this.api.errorMessage(error));
      },
    });
  }

  openPay(booking: Booking) {
    this.payTarget = booking;
    this.payAmount = booking.amountDue;
    this.payMethod = 'bkash';
    this.payNumber = booking.paymentNumber ?? '';
  }

  closePay() {
    this.payTarget = null;
  }

  confirmPay() {
    if (!this.payTarget) return;
    if (this.payMethod !== 'card' && this.payMethod !== 'cash' && !/^01[3-9]\d{8}$/.test(this.payNumber)) {
      this.toast.error('Enter a valid 11-digit mobile wallet number.');
      return;
    }
    this.paying = true;
    this.api
      .post<Booking>(`bookings/${this.payTarget.id}/pay`, {
        paymentMethod: this.payMethod,
        paymentNumber: this.payNumber || null,
        amount: Number(this.payAmount),
      })
      .subscribe({
        next: () => {
          this.paying = false;
          this.closePay();
          this.toast.success('Payment recorded.');
          this.load();
        },
        error: (error) => {
          this.paying = false;
          this.toast.error(this.api.errorMessage(error));
        },
      });
  }
}
