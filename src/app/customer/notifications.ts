import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { NotificationItem } from '../core/models';

interface NotificationGroup {
  key: string;
  subject: string;
  body?: string;
  createdAt: string;
  channels: string[];
  status: string;
  recipient?: string;
}

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-5">
      <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <div class="section-eyebrow">Inbox</div>
          <h1 class="page-title">Notifications</h1>
          <p class="page-sub">Booking confirmations, waiting-list offers, schedule changes and announcements.</p>
        </div>
        <select class="form-select w-auto" [(ngModel)]="channel">
          <option value="">All channels</option>
          <option value="Email">Email</option>
          <option value="SMS">SMS</option>
          <option value="InApp">In-app</option>
        </select>
      </div>

      @if (loading) {
        <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
      } @else if (visible.length === 0) {
        <div class="surface empty-state"><i class="bi bi-bell-slash"></i> No notifications yet.</div>
      } @else {
        <div class="d-flex flex-column gap-3">
          @for (item of visible; track item.key) {
            <div class="surface p-3 p-md-4">
              <div class="d-flex gap-3">
                <span class="channel-icon" [class]="'channel-' + item.channels[0].toLowerCase()">
                  <i class="bi" [class.bi-envelope-fill]="item.channels.includes('Email')"
                     [class.bi-phone-fill]="!item.channels.includes('Email') && item.channels.includes('SMS')"
                     [class.bi-bell-fill]="item.channels.length === 1 && item.channels[0] === 'InApp'"></i>
                </span>
                <div class="flex-grow-1">
                  <div class="d-flex flex-wrap justify-content-between gap-2">
                    <h6 class="fw-bold mb-1">{{ item.subject }}</h6>
                    <span class="muted small">{{ item.createdAt | date: 'dd MMM yyyy, h:mm a' }}</span>
                  </div>
                  <div class="small text-secondary" style="white-space: pre-line">{{ item.body }}</div>
                  <div class="muted small mt-2 d-flex flex-wrap gap-2 align-items-center">
                    @for (channel of item.channels; track channel) {
                      <span class="badge bg-light text-dark">{{ channel }}</span>
                    }
                    @if (item.recipient) { <span>{{ item.recipient }}</span> }
                    <span class="text-success">{{ item.status }}</span>
                  </div>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .channel-icon {
        width: 42px;
        height: 42px;
        border-radius: 12px;
        display: grid;
        place-items: center;
        flex: 0 0 42px;
        background: var(--brand-soft);
        color: var(--brand);
      }
      .channel-sms {
        background: #ecfdf5;
        color: #047857;
      }
      .channel-inapp {
        background: #fffbeb;
        color: #b45309;
      }
    `,
  ],
})
export class NotificationsPage implements OnInit {
  private api = inject(ApiService);
  items: NotificationItem[] = [];
  channel = '';
  loading = true;

  ngOnInit() {
    this.api.get<NotificationItem[]>('notifications/my').subscribe({
      next: (items) => {
        this.items = items;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  /** One card per logical message, with the channels it was delivered on. */
  get grouped(): NotificationGroup[] {
    const map = new Map<string, NotificationGroup>();
    for (const item of this.items) {
      const key = `${item.subject}|${item.body}|${Math.floor(new Date(item.createdAt).getTime() / 60000)}`;
      const existing = map.get(key);
      if (existing) {
        if (!existing.channels.includes(item.channel)) existing.channels.push(item.channel);
      } else {
        map.set(key, {
          key,
          subject: item.subject ?? '(no subject)',
          body: item.body,
          createdAt: item.createdAt,
          channels: [item.channel],
          status: item.status,
          recipient: item.recipient,
        });
      }
    }
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  get visible(): NotificationGroup[] {
    if (!this.channel) return this.grouped;
    return this.grouped.filter((g) => g.channels.includes(this.channel));
  }
}
