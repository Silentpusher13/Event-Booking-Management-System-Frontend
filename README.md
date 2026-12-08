# EventHub — Frontend (Angular 20)

The customer storefront, organizer console and administration workspace for the Event Booking
Management System.

## Run

The API must be running on port **5019** (see `../Event-Booking-Management-System-Backend/README.md`).

```bash
npm install
npx ng serve --port 4200
# http://localhost:4200
```

The base API URL is derived from `window.location.hostname` + port 5019 (`src/app/core/api.service.ts`),
so the same dev build works from localhost, 127.0.0.1 or another machine on the LAN. There is no
proxy to configure.

Build:

```bash
npx ng build              # production
npx ng build --configuration development
```

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Customer | `customer@eventhub.test` | `Customer@123` |
| Organizer | `organizer@eventhub.test` | `Organizer@123` |
| Organizer 2 | `organizer2@eventhub.test` | `Organizer@123` |
| Administrator | `admin@eventhub.test` | `Admin@123` |

The login screen has one-click chips that fill these credentials.

## Routes

### Customer

| Route | Page |
| --- | --- |
| `/home` | Landing page with featured events and policy overview |
| `/events` | Catalogue with search, category filters and availability |
| `/events/:id` | Event detail: seat map, smart allocation, hold, payment, waitlist |
| `/my-tickets` | E-tickets with signed QR, balance payment, cancellation/refund status |
| `/my-waitlist` | Queue position, 30-minute claim window |
| `/notifications` | Grouped email/SMS/in-app inbox |
| `/support` | Create and track queries |
| `/profile` | Account details |

### Organizer (`Organizer` or `Admin`)

`/organizer/dashboard` · `/organizer/events` · `/organizer/bookings` · `/organizer/waitlist` ·
`/organizer/refunds` · `/organizer/communications` · `/organizer/checkin` · `/organizer/reports`

### Administrator

`/admin/dashboard` · `/admin/users` · `/admin/events`

## What the UI does

* Token-based auth (`core/auth.service.ts`) with an HTTP interceptor that adds the bearer token and
  clears the session on 401.
* Role guards for customer/organizer/admin areas; server enforces the same rules.
* Seat holds show a live countdown; released/expired holds return the user to booking.
* QR codes are generated locally with the `qrcode` package from the signed ticket payload.
* Organizers can create events with banner upload, manage a per-event refund policy, approve
  manual bookings, review cancellations, process refunds, send announcements, scan tickets and
  download CSV reports.
* Chart.js renders the booking trend on the organizer dashboard and per-event reports.
* Modals are implemented without Bootstrap's JS so they are reliable in tests and headless
  browsers.

## Notes

* Payments, SMS and SMTP delivery are simulated by the backend unless SMTP is configured.
* All timestamps are rendered in the browser's local timezone via Angular's `DatePipe`.
* `npm test` has no specs after the legacy components were removed; the verification suite used
  during development is the Playwright walkthrough described in the backend README.
