import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="about-hero">
      <div class="container py-5">
        <div class="row align-items-center g-4">
          <div class="col-lg-7">
            <div class="section-eyebrow text-white-50">How EventHub works</div>
            <h1 class="text-white fw-bold">Fair seats. Clear refunds.<br />No double bookings.</h1>
            <p class="text-white-50 mt-3 mb-4" style="max-width: 60ch">
              EventHub is a full-stack event booking management system built around the rules that
              actually matter when inventory and money are involved.
            </p>
            <a class="btn btn-light" routerLink="/events">Browse events</a>
          </div>
          <div class="col-lg-5">
            <div class="rule-card">
              <div class="d-flex justify-content-between"><span class="text-white-50">Concurrent bookings</span><span class="badge bg-success">Serialized</span></div>
              <div class="d-flex justify-content-between mt-2"><span class="text-white-50">Seat hold</span><span class="text-white fw-semibold">15 minutes</span></div>
              <div class="d-flex justify-content-between mt-2"><span class="text-white-50">Waitlist claim window</span><span class="text-white fw-semibold">30 minutes</span></div>
              <div class="d-flex justify-content-between mt-2"><span class="text-white-50">Refund tiers</span><span class="text-white fw-semibold">100 / 75 / 50 / 0%</span></div>
              <div class="d-flex justify-content-between mt-2"><span class="text-white-50">Organizer cancellation</span><span class="text-white fw-semibold">100% refund</span></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div class="container py-5">
      <div class="row g-4">
        <div class="col-lg-7">
          <div class="surface p-4 p-lg-5">
            <h3 class="fw-bold mb-3">Frequently asked questions</h3>

            @for (item of faqs; track item.q; let i = $index) {
              <div class="faq" [class.open]="openIndex === i" (click)="openIndex = openIndex === i ? -1 : i">
                <div class="d-flex justify-content-between align-items-center">
                  <h6 class="fw-bold mb-0 pe-3">{{ item.q }}</h6>
                  <i class="bi" [class.bi-plus-lg]="openIndex !== i" [class.bi-dash-lg]="openIndex === i"></i>
                </div>
                @if (openIndex === i) {
                  <p class="muted small mb-0 mt-2">{{ item.a }}</p>
                }
              </div>
            }
          </div>
        </div>

        <div class="col-lg-5">
          <div class="surface p-4 mb-4">
            <h6 class="fw-bold mb-2"><i class="bi bi-people text-brand me-2"></i>For customers</h6>
            <ul class="small muted ps-3 mb-0">
              <li class="mb-2">Reserve seats instantly with a time-limited hold.</li>
              <li class="mb-2">Pay a 30% deposit or the full amount; settle the balance later.</li>
              <li class="mb-2">Track refunds and cancellation approval in My tickets.</li>
              <li>Receive email, SMS and in-app updates for every change.</li>
            </ul>
          </div>

          <div class="surface p-4 mb-4">
            <h6 class="fw-bold mb-2"><i class="bi bi-megaphone text-brand me-2"></i>For organizers</h6>
            <ul class="small muted ps-3 mb-0">
              <li class="mb-2">Create events with automatic seat maps and tier pricing.</li>
              <li class="mb-2">Publish, postpone or cancel — customers are notified automatically.</li>
              <li class="mb-2">Review cancellations, configure refund rules and process refunds.</li>
              <li>Scan signed QR tickets and export attendance and revenue reports.</li>
            </ul>
          </div>

          <div class="surface p-4">
            <h6 class="fw-bold mb-2"><i class="bi bi-shield-check text-brand me-2"></i>Safety & fairness</h6>
            <p class="muted small mb-0">
              Seat allocation runs in a serializable database transaction, so two customers can never
              buy the same seat. Tickets are HMAC-signed and duplicate scans are rejected. Passwords use
              PBKDF2-SHA256 and API routes enforce role-based access.
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .about-hero {
        background:
          radial-gradient(700px 320px at 15% 0%, rgba(245, 158, 11, 0.28), transparent 60%),
          linear-gradient(120deg, #1a1738, #312e81);
      }
      .rule-card {
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 18px;
        padding: 1.25rem;
        font-size: 0.86rem;
      }
      .faq {
        border-bottom: 1px solid var(--line);
        padding: 0.9rem 0;
        cursor: pointer;
      }
      .faq:last-child {
        border-bottom: 0;
      }
      .faq:hover h6 {
        color: var(--brand);
      }
    `,
  ],
})
export class AboutPage {
  openIndex = 0;

  readonly faqs = [
    {
      q: 'Can two customers book the last seat at the same time?',
      a: 'No. Seat selection and status updates run inside one serializable SQL Server transaction with UPDLOCK/HOLDLOCK hints. The second request waits, re-reads inventory and either receives different seats or a clear SOLD_OUT response — never the same seat.',
    },
    {
      q: 'How long is a seat reserved while payment is pending?',
      a: 'Each event defines a hold window (15 minutes by default, configurable by the organizer). A background service releases expired holds, returns the seats to inventory and offers them to the waiting list.',
    },
    {
      q: 'Can I cancel after paying?',
      a: 'Yes, until the event’s online cancellation deadline (two hours before the event by default). Your refund is calculated from the tiered policy and the organizer reviews the request unless the policy auto-approves it.',
    },
    {
      q: 'Do cancellation charges depend on the time remaining?',
      a: 'Yes. The default policy refunds 100% at 7+ days, 75% at 3–7 days, 50% at 24–72 hours and 0% under 24 hours. Organizers can edit the tiers for each event, within the rule that refunds cannot increase as the event approaches.',
    },
    {
      q: 'What happens if the organizer postpones or cancels an event?',
      a: 'Every confirmed customer is notified by email, SMS and in-app. Postponed tickets remain valid for the new date, and customers can request a 100% refund instead. If the event is cancelled, all bookings are cancelled and a 100% refund is approved automatically.',
    },
    {
      q: 'How are refunds calculated and approved?',
      a: 'The refund percentage is applied to the amount actually paid; the difference is recorded as the cancellation fee. Requests move through Pending → Approved/Rejected → Processed, and each step is written to the audit log. Customers see the live status and transaction reference.',
    },
    {
      q: 'Can an administrator delete an event with confirmed bookings?',
      a: 'Not silently. Deletion is blocked while live bookings exist. An administrator can force it, but the system first cancels the event, issues 100% refunds to every affected customer, notifies them and only then archives the event.',
    },
  ];
}
