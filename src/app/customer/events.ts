import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { EventSummary } from '../core/models';

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="page-head">
      <div class="container py-5">
        <div class="row align-items-end g-3">
          <div class="col-lg-7">
            <div class="section-eyebrow text-white-50">What's on</div>
            <h1 class="fw-bold text-white mb-2">Find your next experience</h1>
            <p class="text-white-50 mb-0">
              Live seat availability, transparent pricing and a waiting list when events sell out.
            </p>
          </div>
          <div class="col-lg-5">
            <div class="search-box">
              <i class="bi bi-search"></i>
              <input [(ngModel)]="search" (ngModelChange)="applyFilters()" placeholder="Search events, venues, categories…" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <div class="container py-4">
      <div class="d-flex flex-wrap gap-2 mb-4">
        <button class="filter-chip" [class.active]="category === ''" (click)="setCategory('')">All</button>
        @for (c of categories; track c) {
          <button class="filter-chip" [class.active]="category === c" (click)="setCategory(c)">{{ c }}</button>
        }
      </div>

      @if (loading) {
        <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
      } @else {
        <div class="d-flex justify-content-between align-items-center mb-3">
          <span class="muted small">{{ filtered.length }} event{{ filtered.length === 1 ? '' : 's' }}</span>
          <select class="form-select form-select-sm w-auto" [(ngModel)]="sort" (ngModelChange)="applyFilters()">
            <option value="date">Soonest first</option>
            <option value="price">Lowest price</option>
            <option value="seats">Most seats left</option>
          </select>
        </div>

        <div class="row g-4">
          @for (event of filtered; track event.eventId) {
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
                  @if (event.status === 'Postponed') {
                    <span class="badge bg-info text-dark position-absolute" style="top:14px;right:14px">Postponed</span>
                  } @else if (event.availableSeats === 0) {
                    <span class="badge bg-dark position-absolute" style="top:14px;right:14px">Sold out</span>
                  } @else if (event.availableSeats <= 10) {
                    <span class="badge bg-warning text-dark position-absolute" style="top:14px;right:14px">
                      {{ event.availableSeats }} left
                    </span>
                  }
                </div>
                <div class="event-body">
                  <div class="event-meta">
                    <span><i class="bi bi-geo-alt me-1"></i>{{ event.location }}</span>
                    <span><i class="bi bi-tag me-1"></i>৳{{ event.minPrice | number: '1.0-0' }}</span>
                  </div>
                  <div class="event-title">{{ event.eventName }}</div>
                  <div class="event-meta mb-2">
                    <span><i class="bi bi-clock me-1"></i>{{ event.eventDate | date: 'EEE, dd MMM · h:mm a' }}</span>
                  </div>
                  <p class="muted small flex-grow-1 mb-3">{{ event.description | slice: 0 : 92 }}…</p>
                  <div class="d-flex gap-2">
                    <a class="btn btn-primary flex-grow-1" [routerLink]="['/events', event.eventId]">
                      {{ event.availableSeats > 0 ? 'Book seats' : event.waitlistEnabled ? 'Join waitlist' : 'View details' }}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          } @empty {
            <div class="col-12 surface empty-state">
              <i class="bi bi-search"></i>
              No events match your filters.
              <div class="mt-2"><button class="btn btn-sm btn-outline-primary" (click)="reset()">Clear filters</button></div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .page-head {
        background:
          radial-gradient(700px 300px at 85% 0%, rgba(139, 92, 246, 0.35), transparent 60%),
          linear-gradient(120deg, #1a1738, #312e81);
      }
      .search-box {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        background: #fff;
        border-radius: 999px;
        padding: 0.35rem 1rem;
        box-shadow: var(--shadow-md);
      }
      .search-box i {
        color: var(--muted);
      }
      .search-box input {
        border: 0;
        outline: 0;
        width: 100%;
        padding: 0.55rem 0;
        background: transparent;
      }
      .filter-chip {
        border: 1px solid var(--line);
        background: #fff;
        border-radius: 999px;
        padding: 0.4rem 0.9rem;
        font-size: 0.85rem;
        font-weight: 600;
        color: #4b5563;
      }
      .filter-chip.active {
        background: var(--brand);
        border-color: var(--brand);
        color: #fff;
      }
    `,
  ],
})
export class EventsPage implements OnInit {
  readonly api = inject(ApiService);

  events: EventSummary[] = [];
  filtered: EventSummary[] = [];
  loading = true;
  search = '';
  category = '';
  sort = 'date';

  get categories(): string[] {
    return Array.from(new Set(this.events.map((e) => e.category).filter(Boolean) as string[]));
  }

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
    this.load();
  }

  load() {
    this.api.get<EventSummary[]>('events').subscribe({
      next: (events) => {
        this.events = events;
        this.applyFilters();
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  setCategory(category: string) {
    this.category = category;
    this.applyFilters();
  }

  reset() {
    this.search = '';
    this.category = '';
    this.sort = 'date';
    this.applyFilters();
  }

  applyFilters() {
    const term = this.search.trim().toLowerCase();
    let list = this.events.filter((event) => {
      const matchesTerm =
        !term ||
        [event.eventName, event.location, event.description, event.category, event.organizerName]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(term));
      const matchesCategory = !this.category || event.category === this.category;
      return matchesTerm && matchesCategory;
    });

    if (this.sort === 'price') list = [...list].sort((a, b) => a.minPrice - b.minPrice);
    else if (this.sort === 'seats') list = [...list].sort((a, b) => b.availableSeats - a.availableSeats);
    else list = [...list].sort((a, b) => +new Date(a.eventDate) - +new Date(b.eventDate));

    this.filtered = list;
  }
}
