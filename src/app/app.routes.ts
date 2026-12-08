import { Routes } from '@angular/router';
import { Navbar } from './navbar/navbar';
import { HomePage } from './customer/home';
import { EventsPage } from './customer/events';
import { EventDetailPage } from './customer/event-detail';
import { TicketsPage } from './customer/tickets';
import { WaitlistPage } from './customer/waitlist';
import { NotificationsPage } from './customer/notifications';
import { SupportPage } from './customer/support';
import { ProfilePage } from './customer/profile';
import { AboutPage } from './customer/about';
import { Login } from './login/login';
import { Registration } from './registration/registration';
import { authGuard, organizerGuard, adminGuard } from './core/guards';
import { OrgShell } from './organizer/shell';
import { OrgDashboard } from './organizer/dashboard';
import { OrgEvents } from './organizer/events';
import { OrgBookings } from './organizer/bookings';
import { OrgWaitlist } from './organizer/waitlist';
import { OrgRefunds } from './organizer/refunds';
import { OrgComms } from './organizer/comms';
import { OrgCheckIn } from './organizer/checkin';
import { OrgReports } from './organizer/reports';
import { AdminShell } from './admin/shell';
import { AdminHome } from './admin/home';
import { AdminUsersPage } from './admin/users';
import { AdminEventsPage } from './admin/events';

export const routes: Routes = [
  {
    path: '',
    component: Navbar,
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', component: HomePage },
      { path: 'events', component: EventsPage },
      { path: 'events/:id', component: EventDetailPage },
      { path: 'eventbooking/:id', component: EventDetailPage },
      { path: 'my-tickets', component: TicketsPage, canActivate: [authGuard] },
      { path: 'my-waitlist', component: WaitlistPage, canActivate: [authGuard] },
      { path: 'notifications', component: NotificationsPage, canActivate: [authGuard] },
      { path: 'support', component: SupportPage, canActivate: [authGuard] },
      { path: 'profile', component: ProfilePage, canActivate: [authGuard] },
      { path: 'about', component: AboutPage },
      { path: 'booking', redirectTo: 'my-tickets', pathMatch: 'full' },
      { path: 'admin', redirectTo: '/admin/dashboard', pathMatch: 'full' },
    ],
  },
  {
    path: 'organizer',
    component: OrgShell,
    canActivate: [organizerGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: OrgDashboard },
      { path: 'events', component: OrgEvents },
      { path: 'bookings', component: OrgBookings },
      { path: 'waitlist', component: OrgWaitlist },
      { path: 'refunds', component: OrgRefunds },
      { path: 'communications', component: OrgComms },
      { path: 'checkin', component: OrgCheckIn },
      { path: 'reports', component: OrgReports },
    ],
  },
  {
    path: 'admin',
    component: AdminShell,
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: AdminHome },
      { path: 'users', component: AdminUsersPage },
      { path: 'events', component: AdminEventsPage },
    ],
  },
  { path: 'login', component: Login },
  { path: 'registration', component: Registration },
  { path: '**', redirectTo: 'home' },
];
