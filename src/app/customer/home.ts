import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { EventSummary } from '../core/models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="hero">
      <div class="container hero-content">
        <div class="row align-items-center g-5">
          <div class="col-lg-7">
            <span class="badge rounded-pill hero-badge mb-3">
              <i class="bi bi-stars me-1"></i> Smart seating · Intelligent waitlist
            </span>
            <h1>Book experiences<br />worth remembering.</h1>
            <p class="lead mt-3">
              Concerts, conferences and comedy nights across Dhaka — with real seat inventory,
              transparent refund policies and instant e-tickets.
            </p>
            <div class="d-flex flex-wrap gap-2 mt-4">
              <a class="btn btn-light btn-lg px-4" routerLink="/events">
                <i class="bi bi-calendar2-event me-2"></i>Explore events
              </a>
              @if (!auth.isLoggedIn()) {
                <a class="btn btn-outline-light btn-lg px-4" routerLink="/registration">Host an event</a>
              } @else if (auth.isOrganizer()) {
                <a class="btn btn-outline-light btn-lg px-4" routerLink="/organizer/dashboard">Organizer console</a>
              }
            </div>

            <div class="d-flex flex-wrap gap-4 mt-5">
              <div class="hero-stat"><strong>{{ events.length || '—' }}</strong><span>Live events</span></div>
              <div class="hero-stat"><strong>15 min</strong><span>Seat hold while you pay</span></div>
              <div class="hero-stat"><strong>100%</strong><span>Refund if we cancel</span></div>
            </div>
          </div>

          <div class="col-lg-5 d-none d-lg-block">
            <div class="hero-card">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <span class="small text-white-50">Next up</span>
                <span class="badge bg-success-subtle text-success-emphasis">On sale</span>
              </div>
              @if (featured) {
                <div class="hero-card-date">{{ featured.eventDate | date: 'dd' }}</div>
                <div class="text-white-50 small text-uppercase mb-1">{{ featured.eventDate | date: 'MMM yyyy' }}</div>
                <h4 class="text-white fw-bold">{{ featured.eventName }}</h4>
                <p class="text-white-50 small">{{ featured.location }}</p>
                <div class="d-flex align-items-center justify-content-between mt-3">
                  <span class="text-white fw-bold">৳{{ featured.minPrice | number: '1.0-0' }}+</span>
                  <span class="badge bg-white text-dark">{{ featured.availableSeats }} seats left</span>
                </div>
                <a class="btn btn-light w-100 mt-3" [routerLink]="['/events', featured.eventId]">View event</a>
              } @else {
                <p class="text-white-50 mb-0">New events are being added.</p>
              }
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="container section-pad">
      <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <div class="section-eyebrow">Happening soon</div>
          <h2 class="fw-bold mb-1">Upcoming events</h2>
          <p class="muted mb-0">Hand-picked experiences with live seat availability.</p>
        </div>
        <a class="btn btn-outline-primary" routerLink="/events">Browse all <i class="bi bi-arrow-right ms-1"></i></a>
      </div>

      @if (loading) {
        <div class="row g-4">
          @for (i of [1, 2, 3]; track i) {
            <div class="col-lg-4"><div class="surface p-4 placeholder-glow"><div class="placeholder col-12 mb-3" style="height:160px"></div><div class="placeholder col-7"></div></div></div>
          }
        </div>
      } @else {
        <div class="row g-4">
          @for (event of events; track event.eventId) {
            <div class="col-lg-4 col-md-6">
              <div class="event-card" [class.sold-out]="event.availableSeats === 0">
                <div class="event-thumb">
                  @if (event.photoPath) {
                    <img [src]="api.imageUrl(event.photoPath)" [alt]="event.eventName" />
                  } @else {
                    <div class="fallback" [style.background]="coverGradient(event)">
                      <i class="bi" [class]="coverIcon(event)"></i>
                      <span class="cover-label">{{ event.category || 'Event' }}</span>
                    </div>
                  }
                  <div class="event-date-chip">
                    <span>{{ event.eventDate | date: 'MMM' }}</span>
                    <strong>{{ event.eventDate | date: 'dd' }}</strong>
                  </div>
                  @if (event.availableSeats === 0) {
                    <span class="badge bg-dark position-absolute" style="top:14px;right:14px">Sold out</span>
                  } @else if (event.availableSeats <= 10) {
                    <span class="badge bg-warning text-dark position-absolute" style="top:14px;right:14px">
                      Only {{ event.availableSeats }} left
                    </span>
                  }
                </div>
                <div class="event-body">
                  <div class="event-meta">
                    <span><i class="bi bi-geo-alt me-1"></i>{{ event.location }}</span>
                    <span><i class="bi bi-tag me-1"></i>৳{{ event.minPrice | number: '1.0-0' }}</span>
                  </div>
                  <div class="event-title">{{ event.eventName }}</div>
                  <p class="muted small flex-grow-1 mb-3">{{ event.description | slice: 0 : 86 }}…</p>
                  <a class="btn btn-primary w-100" [routerLink]="['/events', event.eventId]">
                    {{ event.availableSeats > 0 ? 'Book seats' : 'Join waiting list' }}
                  </a>
                </div>
              </div>
            </div>
          } @empty {
            <div class="col-12 surface empty-state">
              <i class="bi bi-calendar-x"></i>
              No events are on sale right now. Check back soon.
            </div>
          }
        </div>
      }
    </section>

    <section class="container pb-4">
      <div class="surface p-4 p-lg-5">
        <div class="row g-4 align-items-center">
          <div class="col-lg-4">
            <div class="section-eyebrow">Built for trust</div>
            <h2 class="fw-bold">Booking without the guesswork</h2>
            <p class="muted mb-0">Every rule is enforced by the backend, not just the UI.</p>
          </div>
          <div class="col-lg-8">
            <div class="row g-4">
              <div class="col-md-6">
                <div class="feature">
                  <span class="feature-icon"><i class="bi bi-grid-3x3-gap"></i></span>
                  <h6 class="fw-bold mb-1">Smart seat allocation</h6>
                  <p class="muted small mb-0">Best contiguous block: preferred section, closest row, centred seats.</p>
                </div>
              </div>
              <div class="col-md-6">
                <div class="feature">
                  <span class="feature-icon"><i class="bi bi-hourglass-split"></i></span>
                  <h6 class="fw-bold mb-1">Intelligent waiting list</h6>
                  <p class="muted small mb-0">Freed seats are offered by priority with a 30-minute claim window.</p>
                </div>
              </div>
              <div class="col-md-6">
                <div class="feature">
                  <span class="feature-icon"><i class="bi bi-arrow-counterclockwise"></i></span>
                  <h6 class="fw-bold mb-1">Transparent refunds</h6>
                  <p class="muted small mb-0">Tiered percentages by time remaining, reviewed and tracked end to end.</p>
                </div>
              </div>
              <div class="col-md-6">
                <div class="feature">
                  <span class="feature-icon"><i class="bi bi-qr-code-scan"></i></span>
                  <h6 class="fw-bold mb-1">Signed QR entry</h6>
                  <p class="muted small mb-0">HMAC-signed tickets, duplicate scans blocked and attendance logged.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .hero-badge {
        background: rgba(255, 255, 255, 0.12);
        color: #ddd6fe;
        border: 1px solid rgba(255, 255, 255, 0.18);
        padding: 0.45rem 0.8rem;
      }
      .hero-card {
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 24px;
        padding: 1.5rem;
        backdrop-filter: blur(12px);
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.28);
      }
      .hero-card-date {
        font-size: 3.4rem;
        font-weight: 800;
        line-height: 1;
        color: #fff;
      }
      .feature {
        display: flex;
        gap: 0.8rem;
        align-items: flex-start;
      }
      .feature-icon {
        flex: 0 0 42px;
        width: 42px;
        height: 42px;
        border-radius: 12px;
        background: var(--brand-soft);
        color: var(--brand);
        display: grid;
        place-items: center;
        font-size: 1.1rem;
      }
    `,
  ],
})
export class HomePage implements OnInit {
  readonly api = inject(ApiService);
  readonly auth = inject(AuthService);
  events: EventSummary[] = [];
  featured: EventSummary | null = null;
  loading = true;

  coverGradient(event: EventSummary): string {
    const key = (event.category || '').toLowerCase();
    if (key.includes('music')) return 'linear-gradient(135deg,#312e81,#7c3aed 55%,#db2777)';
    if (key.includes('conference') || key.includes('career')) return 'linear-gradient(135deg,#0f766e,#0891b2 55%,#4f46e5)';
    if (key.includes('comedy')) return 'linear-gradient(135deg,#7c2d12,#b45309 55%,#f59e0b)';
    return 'linear-gradient(135deg,#1e1b4b,#4338ca 55%,#8b5cf6)';
  }

  coverIcon(event: EventSummary): string {
    const key = (event.category || '').toLowerCase();
    if (key.includes('music')) return 'bi-music-note-beamed';
    if (key.includes('conference')) return 'bi-people-fill';
    if (key.includes('career')) return 'bi-briefcase-fill';
    if (key.includes('comedy')) return 'bi-emoji-laughing-fill';
    return 'bi-calendar2-event-fill';
  }

  ngOnInit() {
    this.api.get<EventSummary[]>('events', { when: 'upcoming' }).subscribe({
      next: (events) => {
        this.events = events.slice(0, 6);
        this.featured = events.find((event) => event.availableSeats > 0) ?? events[0] ?? null;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }
}
