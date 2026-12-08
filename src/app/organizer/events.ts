import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { EventDetail, EventSummary, RefundPolicy, RefundTier } from '../core/models';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-org-events',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      <div>
        <h1 class="page-title">Events</h1>
        <p class="page-sub">Create, publish, postpone or cancel your events. Seat maps are generated automatically.</p>
      </div>
      <button class="btn btn-primary" (click)="openCreate()"><i class="bi bi-plus-lg me-1"></i>New event</button>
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
      <span class="ms-auto muted small">{{ filtered.length }} event(s)</span>
    </div>

    @if (loading) {
      <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
    } @else {
      <div class="surface">
        <div class="table-responsive">
          <table class="table table-modern">
            <thead>
              <tr>
                <th>Event</th><th>Date</th><th>Status</th><th>Seats</th><th>Price</th><th>Waitlist</th><th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (event of filtered; track event.eventId) {
                <tr>
                  <td style="min-width:220px">
                    <div class="fw-semibold">{{ event.eventName }}</div>
                    <div class="muted small">{{ event.category || 'Uncategorised' }} · {{ event.venue || event.location }}</div>
                  </td>
                  <td class="text-nowrap">{{ event.eventDate | date: 'dd MMM yyyy, h:mm a' }}</td>
                  <td><span class="status-badge" [class]="'status-' + event.status.toLowerCase()">{{ event.status }}</span></td>
                  <td>
                    <div class="small fw-semibold">{{ event.totalSeats - event.availableSeats }} / {{ event.totalSeats }} booked</div>
                    <div class="progress" style="height:4px;width:80px">
                      <div class="progress-bar bg-primary" [style.width.%]="event.totalSeats ? ((event.totalSeats - event.availableSeats) * 100 / event.totalSeats) : 0"></div>
                    </div>
                  </td>
                  <td>৳{{ event.minPrice | number: '1.0-0' }}</td>
                  <td>{{ event.waitlistEnabled ? 'Enabled' : 'Off' }}</td>
                  <td class="text-end" style="min-width:270px">
                    <div class="btn-group btn-group-sm">
                      <button class="btn btn-outline-secondary" title="Edit" (click)="openEdit(event)"><i class="bi bi-pencil"></i></button>
                      @if (event.status === 'Published') {
                        <button class="btn btn-outline-secondary" title="Unpublish" (click)="publish(event, false)"><i class="bi bi-eye-slash"></i></button>
                      } @else if (event.status !== 'Cancelled' && event.status !== 'Completed') {
                        <button class="btn btn-outline-secondary" title="Publish" (click)="publish(event, true)"><i class="bi bi-broadcast"></i></button>
                      }
                      <button class="btn btn-outline-secondary" title="Refund policy" (click)="openPolicy(event)"><i class="bi bi-shield-check"></i></button>
                      <button class="btn btn-outline-secondary" title="Postpone" (click)="openPostpone(event)" [disabled]="event.status === 'Cancelled'"><i class="bi bi-calendar-plus"></i></button>
                      <button class="btn btn-outline-danger" title="Cancel event" (click)="openCancel(event)" [disabled]="event.status === 'Cancelled'"><i class="bi bi-x-octagon"></i></button>
                      <button class="btn btn-outline-danger" title="Delete" (click)="remove(event)"><i class="bi bi-trash"></i></button>
                    </div>
                    <div class="mt-1">
                      <a class="small" routerLink="/organizer/reports" [queryParams]="{ eventId: event.eventId }">Analytics</a>
                      <span class="muted"> · </span>
                      <a class="small" routerLink="/organizer/bookings" [queryParams]="{ eventId: event.eventId }">Bookings</a>
                      <span class="muted"> · </span>
                      <a class="small" routerLink="/organizer/waitlist" [queryParams]="{ eventId: event.eventId }">Waitlist</a>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="7" class="text-center muted py-5">No events yet. Create your first event.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }

    <!-- create / edit form -->
    @if (showForm) {
      <div class="modal-backdrop-custom" (click)="closeForm()"></div>
      <div class="modal-panel modal-wide">
        <div class="d-flex justify-content-between align-items-start mb-2">
          <div>
            <h5 class="fw-bold mb-0">{{ editingId ? 'Edit event' : 'Create new event' }}</h5>
            <div class="muted small">A seat map is generated automatically from the seat settings.</div>
          </div>
          <button class="btn-close" (click)="closeForm()"></button>
        </div>

        <div class="row g-3 mt-1">
          <div class="col-md-8">
            <label class="form-label">Event name *</label>
            <input class="form-control" [(ngModel)]="form.eventName" placeholder="e.g. Dhaka International Music Fest" />
          </div>
          <div class="col-md-4">
            <label class="form-label">Category</label>
            <input class="form-control" [(ngModel)]="form.category" placeholder="Music, Conference…" />
          </div>

          <div class="col-md-6">
            <label class="form-label">Start date & time *</label>
            <input type="datetime-local" class="form-control" [(ngModel)]="form.eventDate" />
          </div>
          <div class="col-md-6">
            <label class="form-label">End date & time</label>
            <input type="datetime-local" class="form-control" [(ngModel)]="form.endDate" />
          </div>

          <div class="col-md-8">
            <label class="form-label">Location / address *</label>
            <input class="form-control" [(ngModel)]="form.location" placeholder="e.g. Army Stadium, Dhaka" />
          </div>
          <div class="col-md-4">
            <label class="form-label">Venue name</label>
            <input class="form-control" [(ngModel)]="form.venue" placeholder="e.g. Army Stadium" />
          </div>

          <div class="col-12">
            <label class="form-label">Description</label>
            <textarea class="form-control" rows="3" [(ngModel)]="form.description" placeholder="What should attendees know?"></textarea>
          </div>

          <div class="col-md-3">
            <label class="form-label">Ticket price (৳) *</label>
            <input type="number" class="form-control" [(ngModel)]="form.ticketPrice" min="1" />
          </div>
          <div class="col-md-3">
            <label class="form-label">Total seats *</label>
            <input type="number" class="form-control" [(ngModel)]="form.totalSeats" min="1" [disabled]="!!editingId" />
          </div>
          <div class="col-md-3">
            <label class="form-label">Seats per row</label>
            <input type="number" class="form-control" [(ngModel)]="form.seatsPerRow" min="1" [disabled]="!!editingId" />
          </div>
          <div class="col-md-3">
            <label class="form-label">Max seats / booking</label>
            <input type="number" class="form-control" [(ngModel)]="form.maxSeatsPerBooking" min="1" max="20" />
          </div>

          <div class="col-md-3">
            <label class="form-label">Hold minutes</label>
            <input type="number" class="form-control" [(ngModel)]="form.reservationHoldMinutes" min="5" max="120" />
          </div>
          <div class="col-md-3">
            <label class="form-label">Cancel deadline (hours)</label>
            <input type="number" class="form-control" [(ngModel)]="form.cancellationDeadlineHours" min="0" />
          </div>
          <div class="col-md-3 d-flex align-items-end">
            <div class="form-check form-switch mb-3">
              <input class="form-check-input" type="checkbox" id="waitlistEnabled" [(ngModel)]="form.waitlistEnabled" />
              <label class="form-check-label" for="waitlistEnabled">Waiting list</label>
            </div>
          </div>
          <div class="col-md-3">
            <label class="form-label">Banner image</label>
            <input type="file" class="form-control" accept="image/png,image/jpeg,image/webp" (change)="onFile($event)" />
          </div>

          @if (!editingId) {
            <div class="col-12">
              <label class="form-label">Sections (optional JSON)</label>
              <textarea class="form-control mono" rows="2" [(ngModel)]="form.sectionsJson"
                placeholder='Leave blank for VIP 15% / Premium 25% / Standard 60%'></textarea>
              <div class="form-text">
                Format: [&#123;"name":"VIP","percent":15,"multiplier":1.75&#125;, …]. Percentages must add to 100.
              </div>
            </div>
          }
        </div>

        @if (formError) { <div class="alert alert-danger small py-2 mt-3">{{ formError }}</div> }

        <div class="d-flex gap-2 mt-4">
          <button class="btn btn-outline-secondary flex-grow-1" (click)="closeForm()">Cancel</button>
          <button class="btn btn-primary flex-grow-1" [disabled]="saving" (click)="save()">
            {{ saving ? 'Saving…' : editingId ? 'Save changes' : 'Create draft' }}
          </button>
        </div>
      </div>
    }

    <!-- refund policy -->
    @if (policyEvent) {
      <div class="modal-backdrop-custom" (click)="policyEvent = null"></div>
      <div class="modal-panel">
        <div class="d-flex justify-content-between align-items-start mb-2">
          <div>
            <h5 class="fw-bold mb-0">Refund policy</h5>
            <div class="muted small">{{ policyEvent.eventName }}</div>
          </div>
          <button class="btn-close" (click)="policyEvent = null"></button>
        </div>

        @if (policy) {
          <div class="form-check form-switch mb-3">
            <input class="form-check-input" type="checkbox" id="requiresApproval" [(ngModel)]="policy.requiresApproval" />
            <label class="form-check-label" for="requiresApproval">Organizer must approve each cancellation</label>
          </div>

          <label class="form-label">Policy name</label>
          <input class="form-control mb-3" [(ngModel)]="policy.name" />

          <label class="form-label">Tiers</label>
          <div class="d-flex flex-column gap-2 mb-2">
            @for (tier of policy.tiers; track $index; let i = $index) {
              <div class="d-flex gap-2 align-items-center">
                <div class="input-group input-group-sm">
                  <input type="number" class="form-control" [(ngModel)]="tier.minHoursBeforeEvent" min="0" />
                  <span class="input-group-text">hours before</span>
                </div>
                <div class="input-group input-group-sm">
                  <input type="number" class="form-control" [(ngModel)]="tier.refundPercent" min="0" max="100" />
                  <span class="input-group-text">% refund</span>
                </div>
                <button class="btn btn-sm btn-outline-danger" (click)="removeTier(i)"><i class="bi bi-trash"></i></button>
              </div>
            }
          </div>
          <button class="btn btn-sm btn-outline-primary mb-2" (click)="addTier()"><i class="bi bi-plus"></i> Add tier</button>
          <div class="muted small mb-3">
            Refund % cannot increase as the event gets closer. Example: 168h → 100%, 72h → 75%, 24h → 50%, 0h → 0%.
          </div>
          @if (policyError) { <div class="alert alert-danger small py-2">{{ policyError }}</div> }
        }

        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary" (click)="resetPolicy()">Use default</button>
          <button class="btn btn-primary flex-grow-1" [disabled]="savingPolicy" (click)="savePolicy()">
            {{ savingPolicy ? 'Saving…' : 'Save policy' }}
          </button>
        </div>
      </div>
    }

    <!-- postpone -->
    @if (postponeEvent) {
      <div class="modal-backdrop-custom" (click)="postponeEvent = null"></div>
      <div class="modal-panel">
        <h5 class="fw-bold">Postpone event</h5>
        <p class="muted small">{{ postponeEvent.eventName }} · currently {{ postponeEvent.eventDate | date: 'dd MMM yyyy, h:mm a' }}</p>
        <label class="form-label">New date & time</label>
        <input type="datetime-local" class="form-control mb-3" [(ngModel)]="postponeDate" />
        <label class="form-label">Reason / note to customers</label>
        <textarea class="form-control mb-3" rows="2" [(ngModel)]="postponeReason"></textarea>
        <div class="alert alert-info small py-2">
          All confirmed customers and waiting-list members will be notified. Tickets stay valid;
          customers may instead request a full refund.
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary flex-grow-1" (click)="postponeEvent = null">Cancel</button>
          <button class="btn btn-primary flex-grow-1" [disabled]="saving" (click)="postpone()">Postpone & notify</button>
        </div>
      </div>
    }

    <!-- cancel event -->
    @if (cancelEventTarget) {
      <div class="modal-backdrop-custom" (click)="cancelEventTarget = null"></div>
      <div class="modal-panel">
        <h5 class="fw-bold text-danger">Cancel event</h5>
        <p class="muted small">
          {{ cancelEventTarget.eventName }} will be cancelled and every confirmed booking refunded 100%.
          All customers and waiting-list members are notified. This cannot be undone.
        </p>
        <label class="form-label">Reason shown to customers</label>
        <textarea class="form-control mb-3" rows="2" [(ngModel)]="cancelReason"></textarea>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary flex-grow-1" (click)="cancelEventTarget = null">Keep event</button>
          <button class="btn btn-danger flex-grow-1" [disabled]="saving" (click)="cancelEvent()">Cancel event & refund</button>
        </div>
      </div>
    }
  `,
})
export class OrgEvents implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);

  events: EventSummary[] = [];
  loading = true;
  search = '';
  statusFilter = '';

  showForm = false;
  editingId: number | null = null;
  saving = false;
  formError = '';
  bannerFile: File | null = null;
  form: any = this.emptyForm();

  policyEvent: EventSummary | null = null;
  policy: RefundPolicy | null = null;
  savingPolicy = false;
  policyError = '';

  postponeEvent: EventSummary | null = null;
  postponeDate = '';
  postponeReason = '';

  cancelEventTarget: EventSummary | null = null;
  cancelReason = '';

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.api.get<EventSummary[]>('organizer/events').subscribe({
      next: (events) => {
        this.events = events;
        this.loading = false;
      },
      error: (error) => {
        this.toast.error(this.api.errorMessage(error));
        this.loading = false;
      },
    });
  }

  get filtered(): EventSummary[] {
    const term = this.search.trim().toLowerCase();
    return this.events.filter((e) => {
      const matches = !term || e.eventName.toLowerCase().includes(term) || (e.location ?? '').toLowerCase().includes(term);
      return matches && (!this.statusFilter || e.status === this.statusFilter);
    });
  }

  emptyForm() {
    return {
      eventName: '',
      description: '',
      category: '',
      eventDate: '',
      endDate: '',
      location: '',
      venue: '',
      ticketPrice: 500,
      totalSeats: 60,
      seatsPerRow: 10,
      maxSeatsPerBooking: 6,
      reservationHoldMinutes: 15,
      cancellationDeadlineHours: 2,
      waitlistEnabled: true,
      sectionsJson: '',
    };
  }

  openCreate() {
    this.form = this.emptyForm();
    this.editingId = null;
    this.bannerFile = null;
    this.formError = '';
    this.showForm = true;
  }

  openEdit(event: EventSummary) {
    this.api.get<EventDetail>(`organizer/events/${event.eventId}`).subscribe({
      next: (detail) => {
        this.editingId = detail.eventId;
        this.bannerFile = null;
        this.formError = '';
        this.form = {
          eventName: detail.eventName,
          description: detail.description ?? '',
          category: detail.category ?? '',
          eventDate: this.toLocalInput(detail.eventDate),
          endDate: detail.endDate ? this.toLocalInput(detail.endDate) : '',
          location: detail.location,
          venue: detail.venue ?? '',
          ticketPrice: detail.ticketPrice,
          totalSeats: detail.totalSeats,
          seatsPerRow: 10,
          maxSeatsPerBooking: detail.maxSeatsPerBooking,
          reservationHoldMinutes: detail.reservationHoldMinutes,
          cancellationDeadlineHours: detail.cancellationDeadlineHours,
          waitlistEnabled: detail.waitlistEnabled,
          sectionsJson: '',
        };
        this.showForm = true;
      },
      error: (error) => this.toast.error(this.api.errorMessage(error)),
    });
  }

  closeForm() {
    this.showForm = false;
  }

  onFile(event: Event) {
    const files = (event.target as HTMLInputElement).files;
    this.bannerFile = files && files.length ? files[0] : null;
  }

  save() {
    this.formError = '';
    if (!this.form.eventName || !this.form.location || !this.form.eventDate || !this.form.ticketPrice) {
      this.formError = 'Name, location, date and price are required.';
      return;
    }

    const data = new FormData();
    data.append('EventName', this.form.eventName);
    data.append('Description', this.form.description ?? '');
    data.append('Category', this.form.category ?? '');
    data.append('EventDate', this.form.eventDate);
    if (this.form.endDate) data.append('EndDate', this.form.endDate);
    data.append('Location', this.form.location);
    data.append('Venue', this.form.venue ?? '');
    data.append('TicketPrice', String(this.form.ticketPrice));
    data.append('TotalSeats', String(this.form.totalSeats));
    data.append('SeatsPerRow', String(this.form.seatsPerRow));
    data.append('MaxSeatsPerBooking', String(this.form.maxSeatsPerBooking));
    data.append('ReservationHoldMinutes', String(this.form.reservationHoldMinutes));
    data.append('CancellationDeadlineHours', String(this.form.cancellationDeadlineHours));
    data.append('WaitlistEnabled', String(this.form.waitlistEnabled));
    if (this.form.sectionsJson) data.append('SectionsJson', this.form.sectionsJson);
    if (this.bannerFile) data.append('Banner', this.bannerFile);

    this.saving = true;
    const request = this.editingId
      ? this.api.upload(`organizer/events/${this.editingId}`, data)
      : this.api.upload('organizer/events', data);

    request.subscribe({
      next: (detail: any) => {
        this.saving = false;
        this.showForm = false;
        this.toast.success(this.editingId ? 'Event updated.' : 'Draft event created. Publish it when ready.');
        this.load();
      },
      error: (error: any) => {
        this.saving = false;
        this.formError = this.api.errorMessage(error);
      },
    });
  }

  publish(event: EventSummary, publish: boolean) {
    this.api.post(`organizer/events/${event.eventId}/${publish ? 'publish' : 'unpublish'}`).subscribe({
      next: () => {
        this.toast.success(publish ? 'Event published.' : 'Event unpublished.');
        this.load();
      },
      error: (error) => this.toast.error(this.api.errorMessage(error)),
    });
  }

  remove(event: EventSummary) {
    if (!confirm(`Delete "${event.eventName}"? Events with live bookings cannot be deleted.`)) return;
    this.api.delete(`organizer/events/${event.eventId}`).subscribe({
      next: () => {
        this.toast.success('Event deleted.');
        this.load();
      },
      error: (error) => this.toast.error(this.api.errorMessage(error)),
    });
  }

  openPolicy(event: EventSummary) {
    this.policyEvent = event;
    this.policyError = '';
    this.api.get<RefundPolicy>(`organizer/events/${event.eventId}/refund-policy`).subscribe({
      next: (policy) => (this.policy = { ...policy, tiers: [...policy.tiers] }),
      error: (error) => this.toast.error(this.api.errorMessage(error)),
    });
  }

  addTier() {
    if (!this.policy) return;
    this.policy.tiers.push({ minHoursBeforeEvent: 0, refundPercent: 0 });
  }

  removeTier(index: number) {
    this.policy?.tiers.splice(index, 1);
  }

  savePolicy() {
    if (!this.policy || !this.policyEvent) return;
    this.policyError = '';
    this.savingPolicy = true;
    this.api
      .put<RefundPolicy>(`organizer/events/${this.policyEvent.eventId}/refund-policy`, {
        name: this.policy.name,
        description: this.policy.description,
        requiresApproval: this.policy.requiresApproval,
        tiers: this.policy.tiers.map((t) => ({
          minHoursBeforeEvent: Number(t.minHoursBeforeEvent),
          refundPercent: Number(t.refundPercent),
        })),
      })
      .subscribe({
        next: () => {
          this.savingPolicy = false;
          this.policyEvent = null;
          this.toast.success('Refund policy saved for this event.');
        },
        error: (error) => {
          this.savingPolicy = false;
          this.policyError = this.api.errorMessage(error);
        },
      });
  }

  resetPolicy() {
    if (!this.policyEvent) return;
    this.api.post(`organizer/events/${this.policyEvent.eventId}/refund-policy/reset`).subscribe({
      next: () => {
        this.policyEvent = null;
        this.toast.info('Event now uses the default refund policy.');
      },
      error: (error) => this.toast.error(this.api.errorMessage(error)),
    });
  }

  openPostpone(event: EventSummary) {
    this.postponeEvent = event;
    this.postponeDate = this.toLocalInput(event.eventDate);
    this.postponeReason = '';
  }

  postpone() {
    if (!this.postponeEvent || !this.postponeDate) return;
    this.saving = true;
    this.api
      .post(`organizer/events/${this.postponeEvent.eventId}/postpone`, {
        newDate: this.postponeDate,
        reason: this.postponeReason,
      })
      .subscribe({
        next: () => {
          this.saving = false;
          this.postponeEvent = null;
          this.toast.success('Event postponed and customers notified.');
          this.load();
        },
        error: (error) => {
          this.saving = false;
          this.toast.error(this.api.errorMessage(error));
        },
      });
  }

  openCancel(event: EventSummary) {
    this.cancelEventTarget = event;
    this.cancelReason = 'Event cancelled by organizer.';
  }

  cancelEvent() {
    if (!this.cancelEventTarget) return;
    this.saving = true;
    this.api
      .post(`organizer/events/${this.cancelEventTarget.eventId}/cancel`, { reason: this.cancelReason })
      .subscribe({
        next: (result: any) => {
          this.saving = false;
          this.cancelEventTarget = null;
          this.toast.success(`Event cancelled. ${result.cancelledBookings} booking(s) refunded.`);
          this.load();
        },
        error: (error) => {
          this.saving = false;
          this.toast.error(this.api.errorMessage(error));
        },
      });
  }

  private toLocalInput(value: string): string {
    const date = new Date(value);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }
}
