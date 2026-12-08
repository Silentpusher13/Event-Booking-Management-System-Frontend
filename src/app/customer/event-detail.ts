import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { Booking, EventDetail, Seat } from '../core/models';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    @if (loading) {
      <div class="container py-5 text-center"><div class="spinner-border text-primary"></div></div>
    } @else if (error) {
      <div class="container py-5">
        <div class="surface empty-state">
          <i class="bi bi-exclamation-circle"></i>
          {{ error }}
          <div class="mt-3"><a class="btn btn-primary" routerLink="/events">Browse events</a></div>
        </div>
      </div>
    } @else if (event) {
      <section class="event-hero">
        @if (event.bannerPath || event.photoPath) {
          <img class="hero-image" [src]="api.imageUrl(event.bannerPath || event.photoPath)" [alt]="event.eventName" />
        } @else {
          <div class="hero-fallback" [style.background]="coverGradient()">
            <i class="bi" [class]="coverIcon()"></i>
          </div>
        }
        <div class="hero-overlay"></div>
        <div class="container hero-inner">
          <a class="text-white-50 small d-inline-flex align-items-center gap-1 mb-3" routerLink="/events">
            <i class="bi bi-arrow-left"></i> All events
          </a>
          <div class="d-flex flex-wrap gap-2 mb-2">
            @if (event.status === 'Postponed') {
              <span class="badge bg-info text-dark">Postponed</span>
            }
            @if (event.status === 'Cancelled') {
              <span class="badge bg-danger">Cancelled</span>
            }
            @if (event.category) {
              <span class="badge bg-white text-dark">{{ event.category }}</span>
            }
            <span class="badge badge-soft">{{ event.availableSeats }} of {{ event.totalSeats }} seats available</span>
          </div>
          <h1 class="text-white fw-bold">{{ event.eventName }}</h1>
          <div class="d-flex flex-wrap gap-4 text-white-50 mt-3">
            <span><i class="bi bi-calendar3 me-2"></i>{{ event.eventDate | date: 'EEEE, dd MMMM yyyy · h:mm a' }}</span>
            <span><i class="bi bi-geo-alt me-2"></i>{{ event.location }}</span>
            <span><i class="bi bi-person-badge me-2"></i>{{ event.organizerName }}</span>
          </div>
          @if (event.postponedFromDate) {
            <div class="alert alert-info mt-3 mb-0 py-2 small d-inline-block">
              <i class="bi bi-info-circle me-1"></i>
              Originally scheduled for {{ event.postponedFromDate | date: 'dd MMM yyyy, h:mm a' }}. Existing tickets
              remain valid for the new date.
            </div>
          }
          @if (event.status === 'Cancelled') {
            <div class="alert alert-danger mt-3 mb-0 py-2 small d-inline-block">
              This event has been cancelled. Confirmed bookings are being refunded in full automatically.
            </div>
          }
        </div>
      </section>

      <div class="container py-5">
        <div class="row g-4">
          <div class="col-lg-7">
            <div class="surface p-4 mb-4">
              <h5 class="fw-bold mb-3">About this event</h5>
              <p class="muted mb-0" style="white-space: pre-line">{{ event.description || 'No description provided.' }}</p>

              <div class="row g-3 mt-4">
                <div class="col-sm-6">
                  <div class="info-tile">
                    <i class="bi bi-geo-alt-fill"></i>
                    <div><span>Venue</span><strong>{{ event.venue || event.location }}</strong></div>
                  </div>
                </div>
                <div class="col-sm-6">
                  <div class="info-tile">
                    <i class="bi bi-clock-history"></i>
                    <div><span>Doors / hold</span><strong>{{ event.reservationHoldMinutes }} min seat hold</strong></div>
                  </div>
                </div>
                <div class="col-sm-6">
                  <div class="info-tile">
                    <i class="bi bi-ticket-perforated"></i>
                    <div><span>Max per booking</span><strong>{{ event.maxSeatsPerBooking }} seats</strong></div>
                  </div>
                </div>
                <div class="col-sm-6">
                  <div class="info-tile">
                    <i class="bi bi-x-circle"></i>
                    <div><span>Cancellation deadline</span><strong>{{ event.cancellationDeadlineHours }}h before event</strong></div>
                  </div>
                </div>
              </div>
            </div>

            <div class="surface p-4 mb-4">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <h5 class="fw-bold mb-0">Seat map</h5>
                <button class="btn btn-sm btn-outline-primary" (click)="toggleMap()">
                  {{ showMap ? 'Hide' : 'Show' }} seat map
                </button>
              </div>

              @if (showMap) {
                <div class="stage">STAGE</div>
                <div class="seat-legend mb-3">
                  <span><i class="seat-dot" style="background:#eef2ff;border:1px solid #c7d2fe"></i>Available</span>
                  <span><i class="seat-dot" style="background:#fef3c7;border:1px solid #fcd34d"></i>On hold</span>
                  <span><i class="seat-dot" style="background:#e5e7eb;border:1px solid #d1d5db"></i>Booked</span>
                </div>
                <div class="seat-grid">
                  @for (row of seatRows; track row.rowLabel) {
                    <div class="seat-row">
                      <span class="seat-row-label">{{ row.rowLabel }}</span>
                      @for (seat of row.seats; track seat.seatId) {
                        <span
                          class="seat"
                          [class]="seat.status.toLowerCase()"
                          [title]="seat.section + ' ' + seat.rowLabel + seat.seatNumber + ' · ৳' + seat.price"
                        >{{ seat.seatNumber }}</span>
                      }
                    </div>
                  } @empty {
                    <div class="muted small">Seat map is not available.</div>
                  }
                </div>
                <div class="muted small mt-3">
                  Seats are assigned automatically to the best contiguous block — you will see the exact
                  seats before paying.
                </div>
              } @else {
                <div class="d-flex flex-wrap gap-3">
                  @for (section of event.sections; track section.name) {
                    <div class="price-tile">
                      <div class="fw-bold">{{ section.name }}</div>
                      <div class="text-brand fw-bold">৳{{ section.price | number: '1.0-0' }}</div>
                      <div class="muted small">{{ section.available }} / {{ section.total }} free</div>
                    </div>
                  }
                </div>
              }
            </div>

            <div class="surface p-4">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <h5 class="fw-bold mb-0"><i class="bi bi-shield-check text-brand me-2"></i>Cancellation & refund policy</h5>
                <span class="badge" [class]="event.refundPolicy.requiresApproval ? 'bg-warning text-dark' : 'bg-success'">
                  {{ event.refundPolicy.requiresApproval ? 'Organizer approval required' : 'Auto-approved' }}
                </span>
              </div>
              <p class="muted small">{{ event.refundPolicy.description }}</p>
              <div class="table-responsive">
                <table class="table table-sm table-modern mb-0">
                  <thead>
                    <tr><th>Cancellation window</th><th class="text-end">Refund</th></tr>
                  </thead>
                  <tbody>
                    @for (tier of event.refundPolicy.tiers; track tier.minHoursBeforeEvent) {
                      <tr>
                        <td>
                          @if (tier.minHoursBeforeEvent === 0) {
                            Less than 24 hours before the event
                          } @else if (tier.minHoursBeforeEvent < 24) {
                            {{ tier.minHoursBeforeEvent }}–24 hours before
                          } @else {
                            {{ tier.minHoursBeforeEvent / 24 }}+ days before
                          }
                        </td>
                        <td class="text-end fw-semibold">{{ tier.refundPercent }}%</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
              <div class="muted small mt-3">
                Refunds are calculated on the amount paid. Online cancellation closes
                {{ event.cancellationDeadlineHours }} hours before the event; if the organizer cancels or
                postpones, you always receive a 100% refund.
              </div>
            </div>
          </div>

          <div class="col-lg-5">
            <div class="booking-card surface">
              @if (step === 'done' && completed) {
                <div class="text-center">
                  <div class="success-ring"><i class="bi bi-check-lg"></i></div>
                  <h4 class="fw-bold mt-3">You're going!</h4>
                  <p class="muted small">
                    Booking <strong>{{ completed.bookingCode }}</strong> is confirmed.
                  </p>
                  <div class="surface-flat p-3 text-start small">
                    <div class="d-flex justify-content-between"><span class="muted">Seats</span><strong>{{ completed.seatList }}</strong></div>
                    <div class="d-flex justify-content-between mt-1"><span class="muted">Paid</span><strong>৳{{ completed.amountPaid | number: '1.0-2' }}</strong></div>
                    <div class="d-flex justify-content-between mt-1"><span class="muted">Outstanding</span><strong>৳{{ completed.amountDue | number: '1.0-2' }}</strong></div>
                  </div>
                  <a class="btn btn-primary w-100 mt-3" routerLink="/my-tickets">
                    <i class="bi bi-qr-code me-1"></i> Open my ticket
                  </a>
                  <button class="btn btn-link w-100 mt-1" (click)="resetFlow()">Book more seats</button>
                </div>
              } @else if (step === 'pay' && hold) {
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <h5 class="fw-bold mb-0">Complete payment</h5>
                  <span class="badge bg-warning text-dark">
                    <i class="bi bi-clock me-1"></i>{{ countdownText }}
                  </span>
                </div>
                <p class="muted small">
                  Your seats are held for {{ event.reservationHoldMinutes }} minutes. The hold is released
                  automatically if payment is not completed.
                </p>

                <div class="surface-flat p-3 mb-3 small">
                  <div class="d-flex justify-content-between mb-1"><span class="muted">{{ hold.numberOfSeats }} × seats</span><span>৳{{ hold.baseAmount | number: '1.0-2' }}</span></div>
                  <div class="d-flex justify-content-between mb-1"><span class="muted">Service fee (5%)</span><span>৳{{ hold.serviceFee | number: '1.0-2' }}</span></div>
                  <div class="d-flex justify-content-between mb-1"><span class="muted">Tax (8%)</span><span>৳{{ hold.tax | number: '1.0-2' }}</span></div>
                  <hr class="hr-soft my-2" />
                  <div class="d-flex justify-content-between fw-bold"><span>Total</span><span>৳{{ hold.totalAmount | number: '1.0-2' }}</span></div>
                  <div class="mt-2 text-brand"><i class="bi bi-seat me-1"></i>{{ hold.seatList }}</div>
                </div>

                <label class="form-label">Payment method</label>
                <select class="form-select mb-3" [(ngModel)]="paymentMethod">
                  <option value="bkash">bKash</option>
                  <option value="nagad">Nagad</option>
                  <option value="rocket">Rocket</option>
                  <option value="card">Card</option>
                  <option value="cash">Cash at counter</option>
                </select>

                @if (paymentMethod !== 'card' && paymentMethod !== 'cash') {
                  <label class="form-label">Wallet number</label>
                  <input class="form-control mb-3" maxlength="11" [(ngModel)]="paymentNumber" placeholder="01XXXXXXXXX" />
                }

                <label class="form-label">
                  Amount to pay
                  <span class="text-muted fw-normal">(min ৳{{ minimumDeposit | number: '1.0-2' }})</span>
                </label>
                <div class="input-group mb-2">
                  <span class="input-group-text">৳</span>
                  <input type="number" class="form-control" [(ngModel)]="paymentAmount" [min]="minimumDeposit" [max]="hold.totalAmount" />
                </div>
                <div class="form-text mb-3">
                  A 30% deposit confirms the booking; pay the balance later from My tickets.
                </div>

                <button class="btn btn-success btn-lg w-100" [disabled]="paying" (click)="pay()">
                  @if (!paying) {
                    <span><i class="bi bi-lock-fill me-1"></i> Pay ৳{{ paymentAmount | number: '1.0-2' }}</span>
                  } @else {
                    <span><span class="spinner-border spinner-border-sm me-2"></span>Processing…</span>
                  }
                </button>
                <button class="btn btn-link w-100 mt-1 text-muted" [disabled]="paying" (click)="releaseHold()">
                  Release seats
                </button>
              } @else {
                <h5 class="fw-bold mb-1">Reserve your seats</h5>
                <p class="muted small">Smart allocation picks the best available block.</p>

                @if (event.canBook) {
                  <div class="d-flex justify-content-between align-items-center mb-3">
                    <span class="form-label mb-0">Seats</span>
                    <div class="stepper">
                      <button type="button" (click)="dec()" [disabled]="seatCount <= 1"><i class="bi bi-dash"></i></button>
                      <span>{{ seatCount }}</span>
                      <button type="button" (click)="inc()" [disabled]="seatCount >= maxSeats"><i class="bi bi-plus"></i></button>
                    </div>
                  </div>

                  <label class="form-label">Preferred section</label>
                  <select class="form-select mb-3" [(ngModel)]="section">
                    <option value="">Best value (cheapest section)</option>
                    @for (s of event.sections; track s.name) {
                      <option [value]="s.name" [disabled]="s.available < seatCount">{{ s.name }} · ৳{{ s.price | number: '1.0-0' }}</option>
                    }
                  </select>

                  <div class="surface-flat p-3 mb-3 small">
                    <div class="d-flex justify-content-between mb-1"><span class="muted">Tickets</span><span>৳{{ subtotal | number: '1.0-2' }}</span></div>
                    <div class="d-flex justify-content-between mb-1"><span class="muted">Service fee + tax</span><span>৳{{ fees | number: '1.0-2' }}</span></div>
                    <hr class="hr-soft my-2" />
                    <div class="d-flex justify-content-between fw-bold"><span>Estimated total</span><span>৳{{ estimatedTotal | number: '1.0-2' }}</span></div>
                  </div>

                  <button class="btn btn-primary btn-lg w-100" [disabled]="reserving" (click)="reserve()">
                    @if (!reserving) {
                      <span><i class="bi bi-grid-3x3-gap me-1"></i> Reserve {{ seatCount }} seat{{ seatCount > 1 ? 's' : '' }}</span>
                    } @else {
                      <span><span class="spinner-border spinner-border-sm me-2"></span>Allocating…</span>
                    }
                  </button>
                  <div class="muted small text-center mt-2">No charge until you confirm payment.</div>
                } @else {
                  <div class="alert alert-warning small">
                    <i class="bi bi-exclamation-triangle me-1"></i>
                    {{ event.status !== 'Published' ? 'This event is not currently open for booking.' : 'This event is sold out.' }}
                  </div>

                  @if (event.waitlistEnabled) {
                    <div class="fw-semibold mb-2">Join the intelligent waiting list</div>
                    <p class="muted small">
                      We notify you by email and SMS when seats are released. Offers are held for
                      30 minutes and priority is given to earlier requests.
                    </p>
                    <div class="row g-2 mb-3">
                      <div class="col-5">
                        <label class="form-label small">Seats</label>
                        <input type="number" class="form-control" min="1" [max]="event.maxSeatsPerBooking" [(ngModel)]="waitlistSeats" />
                      </div>
                      <div class="col-7">
                        <label class="form-label small">Section</label>
                        <select class="form-select" [(ngModel)]="waitlistSection">
                          <option value="">Any</option>
                          @for (s of event.sections; track s.name) { <option [value]="s.name">{{ s.name }}</option> }
                        </select>
                      </div>
                    </div>
                    <button class="btn btn-outline-primary w-100" [disabled]="joining" (click)="joinWaitlist()">
                      @if (!joining) { <span><i class="bi bi-hourglass-split me-1"></i> Join waiting list</span> }
                      @else { <span>Joining…</span> }
                    </button>
                    <div class="text-center small muted mt-2">{{ event.waitlistCount }} people already waiting</div>
                  }
                }
              }
            </div>

            @if (event.availableSeats > 0 && event.canBook) {
              <div class="surface p-3 mt-3 d-flex gap-2 align-items-start">
                <i class="bi bi-info-circle text-brand"></i>
                <div class="small muted">
                  Seats are allocated to the best contiguous block in your preferred section. If your
                  preferred section cannot fit your party, we fall back to the best seats available.
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .event-hero {
        position: relative;
        min-height: 380px;
        display: flex;
        align-items: flex-end;
        background: linear-gradient(120deg, #1a1738, #312e81);
        overflow: hidden;
        padding-bottom: 2rem;
      }
      .hero-image {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .hero-fallback {
        position: absolute;
        inset: 0;
        display: grid;
        place-items: center;
        font-size: 11rem;
        color: rgba(255, 255, 255, 0.1);
        overflow: hidden;
      }
      .hero-fallback::after {
        content: '';
        position: absolute;
        inset: 0;
        background-image: radial-gradient(rgba(255, 255, 255, 0.14) 1px, transparent 1px);
        background-size: 24px 24px;
        opacity: 0.5;
      }
      .hero-overlay {
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(10, 10, 25, 0.25), rgba(10, 10, 25, 0.88));
      }
      .hero-inner {
        position: relative;
        z-index: 2;
        padding-top: 5rem;
      }
      .hero-inner h1 {
        font-size: clamp(1.9rem, 4vw, 3rem);
        max-width: 24ch;
      }
      .info-tile {
        display: flex;
        gap: 0.7rem;
        align-items: flex-start;
        background: #fafaff;
        border: 1px solid var(--line);
        border-radius: 12px;
        padding: 0.7rem 0.8rem;
      }
      .info-tile i {
        color: var(--brand);
        font-size: 1.05rem;
      }
      .info-tile span {
        display: block;
        color: var(--muted);
        font-size: 0.72rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }
      .info-tile strong {
        font-size: 0.86rem;
      }
      .price-tile {
        border: 1px solid var(--line);
        border-radius: 12px;
        padding: 0.7rem 0.9rem;
        min-width: 120px;
      }
      .booking-card {
        padding: 1.4rem;
        position: sticky;
        top: 90px;
      }
      .stepper {
        display: flex;
        align-items: center;
        gap: 0.7rem;
        border: 1px solid var(--line);
        border-radius: 11px;
        padding: 0.25rem;
      }
      .stepper button {
        border: 0;
        background: #f3f4f6;
        border-radius: 8px;
        width: 30px;
        height: 30px;
      }
      .stepper span {
        min-width: 22px;
        text-align: center;
        font-weight: 700;
      }
      .success-ring {
        width: 64px;
        height: 64px;
        border-radius: 50%;
        background: #ecfdf5;
        color: #059669;
        font-size: 1.6rem;
        display: grid;
        place-items: center;
        margin: 0 auto;
      }
      @media (max-width: 992px) {
        .booking-card {
          position: static;
        }
      }
    `,
  ],
})
export class EventDetailPage implements OnInit, OnDestroy {
  readonly api = inject(ApiService);
  private auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);

  event: EventDetail | null = null;
  seats: Seat[] = [];
  seatRows: { rowLabel: string; seats: Seat[] }[] = [];
  loading = true;
  error = '';
  showMap = false;

  seatCount = 1;
  section = '';
  reserving = false;
  hold: Booking | null = null;
  step: 'select' | 'pay' | 'done' = 'select';
  completed: Booking | null = null;

  paymentMethod = 'bkash';
  paymentNumber = '';
  paymentAmount = 0;
  paying = false;

  waitlistSeats = 1;
  waitlistSection = '';
  joining = false;

  secondsLeft = 0;
  countdownText = '';
  private timer: any = null;

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.error = 'Event not found.';
      this.loading = false;
      return;
    }
    this.api.get<EventDetail>(`events/${id}`).subscribe({
      next: (event) => {
        this.event = event;
        this.searchFromQuery();
        this.loading = false;
        this.loadSeats();
      },
      error: (error) => {
        this.error = this.api.errorMessage(error);
        this.loading = false;
      },
    });
  }

  ngOnDestroy() {
    this.stopTimer();
  }

  private searchFromQuery() {
    const seats = Number(this.route.snapshot.queryParamMap.get('seats'));
    if (seats > 0) this.seatCount = Math.min(seats, this.maxSeats);
    const section = this.route.snapshot.queryParamMap.get('section');
    if (section) this.section = section;
  }

  coverGradient(): string {
    const key = (this.event?.category || '').toLowerCase();
    if (key.includes('music')) return 'linear-gradient(120deg,#1e1b4b,#4c1d95 45%,#9d174d)';
    if (key.includes('conference') || key.includes('career')) return 'linear-gradient(120deg,#042f2e,#0f766e 45%,#1d4ed8)';
    if (key.includes('comedy')) return 'linear-gradient(120deg,#431407,#9a3412 45%,#d97706)';
    return 'linear-gradient(120deg,#1e1b4b,#4338ca 55%,#7c3aed)';
  }

  coverIcon(): string {
    const key = (this.event?.category || '').toLowerCase();
    if (key.includes('music')) return 'bi-music-note-beamed';
    if (key.includes('conference')) return 'bi-people-fill';
    if (key.includes('career')) return 'bi-briefcase-fill';
    if (key.includes('comedy')) return 'bi-emoji-laughing-fill';
    return 'bi-calendar2-event-fill';
  }

  get maxSeats(): number {
    return Math.max(1, Math.min(this.event?.maxSeatsPerBooking ?? 1, this.event?.availableSeats ?? 1));
  }

  get currentPrice(): number {
    if (!this.event) return 0;
    if (this.section) return this.event.sections.find((s) => s.name === this.section)?.price ?? this.event.ticketPrice;
    const available = this.event.sections.filter((s) => s.available > 0);
    return available.length ? Math.min(...available.map((s) => s.price)) : this.event.ticketPrice;
  }

  get subtotal(): number {
    return this.currentPrice * this.seatCount;
  }

  get fees(): number {
    return Math.round(this.subtotal * 0.13 * 100) / 100;
  }

  get estimatedTotal(): number {
    return Math.round((this.subtotal + this.fees) * 100) / 100;
  }

  get minimumDeposit(): number {
    return Math.round((this.hold?.totalAmount ?? 0) * 0.3 * 100) / 100;
  }

  inc() {
    if (this.seatCount < this.maxSeats) this.seatCount++;
  }

  dec() {
    if (this.seatCount > 1) this.seatCount--;
  }

  toggleMap() {
    this.showMap = !this.showMap;
  }

  loadSeats() {
    if (!this.event) return;
    this.api.get<Seat[]>(`events/${this.event.eventId}/seats`).subscribe({
      next: (seats) => {
        this.seats = seats;
        const grouped = new Map<string, Seat[]>();
        for (const seat of seats) {
          if (!grouped.has(seat.rowLabel)) grouped.set(seat.rowLabel, []);
          grouped.get(seat.rowLabel)!.push(seat);
        }
        this.seatRows = Array.from(grouped.entries()).map(([rowLabel, rowSeats]) => ({
          rowLabel,
          seats: rowSeats.sort((a, b) => a.seatNumber - b.seatNumber),
        }));
      },
      error: () => undefined,
    });
  }

  reserve() {
    if (!this.event) return;
    if (!this.requireLogin()) return;

    this.reserving = true;
    this.api
      .post<Booking>('bookings/hold', {
        eventId: this.event.eventId,
        numberOfSeats: this.seatCount,
        sectionPreference: this.section || null,
      })
      .subscribe({
        next: (booking) => {
          this.reserving = false;
          this.hold = booking;
          this.paymentAmount = booking.totalAmount;
          this.step = 'pay';
          this.startTimer();
          this.loadSeats();
          this.toast.success(`Seats held: ${booking.seatList}`);
        },
        error: (error) => {
          this.reserving = false;
          this.toast.error(this.api.errorMessage(error));
          this.loadSeats();
          if (this.event) this.reloadEvent();
        },
      });
  }

  pay() {
    if (!this.hold) return;
    const method = this.paymentMethod;
    if (method !== 'card' && method !== 'cash' && !/^01[3-9]\d{8}$/.test(this.paymentNumber)) {
      this.toast.error('Enter a valid 11-digit mobile wallet number.');
      return;
    }

    this.paying = true;
    this.api
      .post<Booking>(`bookings/${this.hold.id}/pay`, {
        paymentMethod: method,
        paymentNumber: this.paymentNumber || null,
        amount: Number(this.paymentAmount),
      })
      .subscribe({
        next: (booking) => {
          this.paying = false;
          this.completed = booking;
          this.step = 'done';
          this.stopTimer();
          this.loadSeats();
          this.reloadEvent();
          this.toast.success('Payment successful — your e-ticket is ready.');
        },
        error: (error) => {
          this.paying = false;
          this.toast.error(this.api.errorMessage(error));
        },
      });
  }

  releaseHold() {
    if (!this.hold) return;
    this.api
      .post(`bookings/${this.hold.id}/cancel`, { reason: 'Released by customer before payment' })
      .subscribe({
        next: () => {
          this.stopTimer();
          this.hold = null;
          this.step = 'select';
          this.loadSeats();
          this.reloadEvent();
          this.toast.info('Seats released.');
        },
        error: (error) => this.toast.error(this.api.errorMessage(error)),
      });
  }

  resetFlow() {
    this.hold = null;
    this.completed = null;
    this.step = 'select';
    this.reloadEvent();
    this.loadSeats();
  }

  joinWaitlist() {
    if (!this.event || !this.requireLogin()) return;
    this.joining = true;
    this.api
      .post(`waitlist/events/${this.event.eventId}`, {
        seatsRequested: this.waitlistSeats,
        sectionPreference: this.waitlistSection || null,
      })
      .subscribe({
        next: (entry: any) => {
          this.joining = false;
          this.toast.success(`You are #${entry.position} on the waiting list.`);
          this.reloadEvent();
        },
        error: (error) => {
          this.joining = false;
          this.toast.error(this.api.errorMessage(error));
        },
      });
  }

  private requireLogin(): boolean {
    if (this.auth.isLoggedIn()) return true;
    this.router.navigate(['/login'], {
      queryParams: { returnUrl: this.router.url },
    });
    return false;
  }

  private reloadEvent() {
    if (!this.event) return;
    this.api.get<EventDetail>(`events/${this.event.eventId}`).subscribe({
      next: (event) => (this.event = event),
    });
  }

  private startTimer() {
    this.stopTimer();
    this.tick();
    this.timer = setInterval(() => this.tick(), 1000);
  }

  private tick() {
    if (!this.hold?.holdExpiresAt) return;
    const diff = Math.floor((new Date(this.hold.holdExpiresAt).getTime() - Date.now()) / 1000);
    this.secondsLeft = Math.max(0, diff);
    const minutes = Math.floor(this.secondsLeft / 60);
    const seconds = this.secondsLeft % 60;
    this.countdownText = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    if (this.secondsLeft <= 0) {
      this.stopTimer();
      this.step = 'select';
      this.hold = null;
      this.toast.error('Your seat hold expired and the seats were released.');
      this.reloadEvent();
      this.loadSeats();
    }
  }

  private stopTimer() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }
}
