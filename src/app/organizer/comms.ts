import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { EventSummary, NotificationItem, SupportTicket } from '../core/models';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-org-comms',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      <div>
        <h1 class="page-title">Communications</h1>
        <p class="page-sub">Announcements, schedule changes and customer queries — email, SMS and in-app.</p>
      </div>
      <span class="badge badge-soft">Delivery is simulated in demo mode</span>
    </div>

    <div class="row g-4">
      <div class="col-lg-6">
        <div class="surface p-4 h-100">
          <h6 class="fw-bold mb-3"><i class="bi bi-megaphone text-brand me-2"></i>Send an announcement</h6>

          <label class="form-label">Event</label>
          <select class="form-select mb-3" [(ngModel)]="announcement.eventId">
            <option [ngValue]="null">Select event</option>
            @for (event of events; track event.eventId) { <option [ngValue]="event.eventId">{{ event.eventName }}</option> }
          </select>

          <label class="form-label">Audience</label>
          <select class="form-select mb-3" [(ngModel)]="announcement.audience">
            <option value="All">Everyone (bookings + waiting list)</option>
            <option value="Confirmed">Confirmed bookings</option>
            <option value="Pending">Pending bookings</option>
            <option value="Waitlist">Waiting list</option>
          </select>

          <label class="form-label">Channels</label>
          <div class="d-flex gap-3 mb-3">
            @for (channel of channels; track channel) {
              <div class="form-check">
                <input class="form-check-input" type="checkbox" [id]="'ch-' + channel" [(ngModel)]="selectedChannels[channel]" />
                <label class="form-check-label small" [for]="'ch-' + channel">{{ channel }}</label>
              </div>
            }
          </div>

          <label class="form-label">Title</label>
          <input class="form-control mb-3" [(ngModel)]="announcement.title" placeholder="e.g. Gate opens at 5 PM" />

          <label class="form-label">Message</label>
          <textarea class="form-control mb-3" rows="4" [(ngModel)]="announcement.body" placeholder="Write the announcement…"></textarea>

          @if (announceError) { <div class="alert alert-danger small py-2">{{ announceError }}</div> }

          <button class="btn btn-primary w-100" [disabled]="sending || !announcement.eventId" (click)="send()">
            {{ sending ? 'Sending…' : 'Send announcement' }}
          </button>

          <div class="muted small mt-2">
            Customers receive booking confirmations, schedule changes, waitlist offers and announcements.
            Configure SMTP in the backend to send real email.
          </div>
        </div>
      </div>

      <div class="col-lg-6">
        <div class="surface p-4 h-100">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h6 class="fw-bold mb-0"><i class="bi bi-bell text-brand me-2"></i>Delivery log</h6>
            <select class="form-select form-select-sm w-auto" [(ngModel)]="logEventId" (ngModelChange)="loadNotifications()">
              <option [ngValue]="null">Select event</option>
              @for (event of events; track event.eventId) { <option [ngValue]="event.eventId">{{ event.eventName }}</option> }
            </select>
          </div>

          @if (notifications.length === 0) {
            <div class="empty-state py-4"><i class="bi bi-inbox"></i> No messages yet.</div>
          } @else {
            <div class="d-flex flex-column gap-2" style="max-height: 430px; overflow:auto">
              @for (item of notifications; track item.id) {
                <div class="surface-flat p-2">
                  <div class="d-flex justify-content-between gap-2">
                    <span class="small fw-semibold">{{ item.subject }}</span>
                    <span class="badge bg-light text-dark">{{ item.channel }}</span>
                  </div>
                  <div class="muted small">{{ item.createdAt | date: 'dd MMM, h:mm a' }} · {{ item.recipient || 'in-app' }} · {{ item.status }}</div>
                </div>
              }
            </div>
          }
        </div>
      </div>

      <div class="col-12">
        <div class="surface">
          <div class="d-flex justify-content-between align-items-center p-4 pb-2">
            <h6 class="fw-bold mb-0"><i class="bi bi-chat-dots text-brand me-2"></i>Customer queries</h6>
            <button class="btn btn-sm btn-outline-primary" (click)="loadTickets()">Refresh</button>
          </div>
          <div class="table-responsive">
            <table class="table table-modern">
              <thead><tr><th>Customer</th><th>Subject</th><th>Event</th><th>Status</th><th>Received</th><th class="text-end">Actions</th></tr></thead>
              <tbody>
                @for (ticket of tickets; track ticket.id) {
                  <tr>
                    <td class="small"><div class="fw-semibold">{{ ticket.customerName }}</div><div class="muted">{{ ticket.customerEmail }}</div></td>
                    <td class="small">
                      <div class="fw-semibold">{{ ticket.subject }}</div>
                      <div class="muted">{{ ticket.message | slice: 0 : 80 }}</div>
                    </td>
                    <td class="small">{{ ticket.eventName || 'General' }}</td>
                    <td><span class="status-badge" [class]="'status-' + ticket.status.toLowerCase()">{{ ticket.status }}</span></td>
                    <td class="small">{{ ticket.createdAt | date: 'dd MMM, h:mm a' }}</td>
                    <td class="text-end">
                      @if (ticket.answer) {
                        <button class="btn btn-sm btn-outline-secondary" (click)="viewTicket(ticket)">View reply</button>
                      } @else {
                        <button class="btn btn-sm btn-primary" (click)="viewTicket(ticket)">Reply</button>
                      }
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="6" class="text-center muted py-4">No customer queries.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    @if (replyTarget) {
      <div class="modal-backdrop-custom" (click)="replyTarget = null"></div>
      <div class="modal-panel">
        <div class="d-flex justify-content-between align-items-start mb-2">
          <div>
            <h5 class="fw-bold mb-0">{{ replyTarget.subject }}</h5>
            <div class="muted small">{{ replyTarget.customerName }} · {{ replyTarget.createdAt | date: 'dd MMM, h:mm a' }}</div>
          </div>
          <button class="btn-close" (click)="replyTarget = null"></button>
        </div>
        <div class="surface-flat p-3 small mb-3">{{ replyTarget.message }}</div>

        @if (replyTarget.answer) {
          <div class="alert alert-info small py-2"><strong>Your reply:</strong> {{ replyTarget.answer }}</div>
        } @else {
          <label class="form-label">Reply</label>
          <textarea class="form-control mb-3" rows="4" [(ngModel)]="replyText"></textarea>
          <button class="btn btn-primary w-100" [disabled]="sending" (click)="sendReply()">Send reply</button>
        }
      </div>
    }
  `,
})
export class OrgComms implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  events: EventSummary[] = [];
  notifications: NotificationItem[] = [];
  tickets: SupportTicket[] = [];
  logEventId: number | null = null;

  readonly channels = ['Email', 'SMS', 'InApp'];
  selectedChannels: Record<string, boolean> = { Email: true, SMS: true, InApp: true };

  announcement = { eventId: null as number | null, audience: 'Confirmed', title: '', body: '' };
  sending = false;
  announceError = '';

  replyTarget: SupportTicket | null = null;
  replyText = '';

  ngOnInit() {
    this.api.get<EventSummary[]>('organizer/events').subscribe({ next: (events) => (this.events = events) });
    this.loadTickets();
  }

  send() {
    this.announceError = '';
    if (!this.announcement.eventId || !this.announcement.title.trim() || !this.announcement.body.trim()) {
      this.announceError = 'Choose an event and add a title and message.';
      return;
    }
    const channels = this.channels.filter((c) => this.selectedChannels[c]);
    if (channels.length === 0) {
      this.announceError = 'Select at least one channel.';
      return;
    }

    this.sending = true;
    this.api
      .post(`organizer/events/${this.announcement.eventId}/announcements`, {
        title: this.announcement.title,
        body: this.announcement.body,
        audience: this.announcement.audience,
        channels,
      })
      .subscribe({
        next: (result: any) => {
          this.sending = false;
          this.toast.success(`Announcement sent to ${result.recipients} recipient(s).`);
          this.logEventId = this.announcement.eventId;
          this.loadNotifications();
          this.announcement.title = '';
          this.announcement.body = '';
        },
        error: (error) => {
          this.sending = false;
          this.announceError = this.api.errorMessage(error);
        },
      });
  }

  loadNotifications() {
    if (!this.logEventId) {
      this.notifications = [];
      return;
    }
    this.api.get<NotificationItem[]>(`organizer/events/${this.logEventId}/notifications`).subscribe({
      next: (items) => (this.notifications = items),
      error: (error) => this.toast.error(this.api.errorMessage(error)),
    });
  }

  loadTickets() {
    this.api.get<SupportTicket[]>('organizer/support').subscribe({
      next: (tickets) => (this.tickets = tickets),
      error: (error) => this.toast.error(this.api.errorMessage(error)),
    });
  }

  viewTicket(ticket: SupportTicket) {
    this.replyTarget = ticket;
    this.replyText = '';
  }

  sendReply() {
    if (!this.replyTarget || !this.replyText.trim()) return;
    this.sending = true;
    this.api.post(`organizer/support/${this.replyTarget.id}/reply`, { answer: this.replyText }).subscribe({
      next: () => {
        this.sending = false;
        this.replyTarget = null;
        this.toast.success('Reply sent to the customer.');
        this.loadTickets();
      },
      error: (error) => {
        this.sending = false;
        this.toast.error(this.api.errorMessage(error));
      },
    });
  }
}
