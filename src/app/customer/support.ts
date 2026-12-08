import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { Booking, SupportTicket } from '../core/models';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-support',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-5">
      <div class="row g-4">
        <div class="col-lg-7">
          <div class="section-eyebrow">We're here to help</div>
          <h1 class="page-title">Support & queries</h1>
          <p class="page-sub mb-4">
            Ask about a booking, a refund or an event change. Organizers reply inside the app and by email.
          </p>

          <div class="surface p-4 mb-4">
            <h5 class="fw-bold mb-3">Send a new query</h5>
            @if (error) { <div class="alert alert-danger small py-2">{{ error }}</div> }
            <label class="form-label">Related booking (optional)</label>
            <select class="form-select mb-3" [(ngModel)]="eventId">
              <option [ngValue]="null">General question</option>
              @for (b of eventOptions; track b.eventId) {
                <option [ngValue]="b.eventId">{{ b.eventName }}</option>
              }
            </select>

            <label class="form-label">Subject</label>
            <input class="form-control mb-3" [(ngModel)]="subject" placeholder="e.g. Refund timing for a cancelled booking" />

            <label class="form-label">Message</label>
            <textarea class="form-control mb-3" rows="5" [(ngModel)]="message" placeholder="Describe your question…"></textarea>

            <button class="btn btn-primary" [disabled]="sending" (click)="send()">
              {{ sending ? 'Sending…' : 'Send query' }}
            </button>
          </div>
        </div>

        <div class="col-lg-5">
          <div class="surface p-4">
            <h5 class="fw-bold mb-3">Your queries</h5>
            @if (tickets.length === 0) {
              <div class="empty-state py-4"><i class="bi bi-chat-dots"></i> No queries yet.</div>
            } @else {
              <div class="d-flex flex-column gap-3">
                @for (ticket of tickets; track ticket.id) {
                  <div class="surface-flat p-3">
                    <div class="d-flex justify-content-between gap-2">
                      <strong class="small">{{ ticket.subject }}</strong>
                      <span class="status-badge" [class]="'status-' + ticket.status.toLowerCase()">{{ ticket.status }}</span>
                    </div>
                    <div class="muted small mt-1">{{ ticket.createdAt | date: 'dd MMM, h:mm a' }}</div>
                    <div class="small mt-2">{{ ticket.message }}</div>
                    @if (ticket.answer) {
                      <div class="answer-box small mt-2">
                        <div class="fw-semibold mb-1"><i class="bi bi-reply-fill me-1"></i>Organizer reply</div>
                        <div style="white-space: pre-line">{{ ticket.answer }}</div>
                        <div class="muted mt-1" style="font-size:0.7rem">{{ ticket.answeredAt | date: 'dd MMM, h:mm a' }}</div>
                      </div>
                    }
                  </div>
                }
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .answer-box {
        background: #eef2ff;
        border-radius: 10px;
        padding: 0.6rem 0.7rem;
      }
    `,
  ],
})
export class SupportPage implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  bookings: Booking[] = [];
  tickets: SupportTicket[] = [];
  eventId: number | null = null;
  subject = '';
  message = '';
  sending = false;
  error = '';

  ngOnInit() {
    this.api.get<Booking[]>('bookings/my').subscribe({ next: (b) => (this.bookings = b) });
    this.loadTickets();
  }

  get eventOptions(): { eventId: number; eventName: string }[] {
    const map = new Map<number, string>();
    for (const booking of this.bookings) {
      if (!map.has(booking.eventId)) map.set(booking.eventId, booking.eventName);
    }
    return Array.from(map.entries()).map(([eventId, eventName]) => ({ eventId, eventName }));
  }

  loadTickets() {
    this.api.get<SupportTicket[]>('support/my').subscribe({ next: (t) => (this.tickets = t) });
  }

  send() {
    this.error = '';
    if (!this.subject.trim() || !this.message.trim()) {
      this.error = 'Please add a subject and a message.';
      return;
    }
    this.sending = true;
    this.api.post<SupportTicket>('support', { eventId: this.eventId, subject: this.subject, message: this.message }).subscribe({
      next: () => {
        this.sending = false;
        this.subject = '';
        this.message = '';
        this.toast.success('Your query was sent to the organizer.');
        this.loadTickets();
      },
      error: (error) => {
        this.sending = false;
        this.error = this.api.errorMessage(error);
      },
    });
  }
}
