import { Routes } from '@angular/router';
import { Registration } from './registration/registration';
import { Login } from './login/login';
import { Home } from './home/home';
import { Navbar } from './navbar/navbar';
import { Footer } from './footer/footer';
import { AdminDashboard } from './admin/admindashboard/admindashboard';
import { AdminUsers } from './admin/useradmin/useradmin';
import { Events } from './events/events';
import { EventAdmin } from './admin/eventadmin/eventadmin';
import { AuthGuard } from './guards/auth-guard';
import { AdminGuard } from './guards/admin-guard';
import { Eventbooking } from './eventbooking/eventbooking';
import { Booking } from './booking/booking';
import { BookingAdmin } from './admin/bookingadmin/bookingadmin';
import { Profile } from './profile/profile';
import { About } from './about/about';
import { Dashboard } from './admin/dashboard/dashboard';


export const routes: Routes = [

    {
        path:'',
        component:Navbar, 
        children:[
    {path: '',redirectTo:'home',pathMatch:'full'},
    {path: 'home',component:Home},
    {path:'events',component:Events, canActivate: [AuthGuard]},
    {path: 'eventbooking/:id', component: Eventbooking, canActivate: [AuthGuard]},
    {path:'admin',component:AdminDashboard, canActivate: [AdminGuard],children:[
      {path:'',component:Dashboard},
      {path:'useradmin',component:AdminUsers, canActivate: [AdminGuard]},
      {path:'eventadmin',component:EventAdmin, canActivate: [AdminGuard]},
      {path:'bookingadmin',component:BookingAdmin, canActivate: [AdminGuard]}
    ]},
    {path:'useradmin',component:AdminUsers, canActivate: [AdminGuard]},
    { path: '', redirectTo: 'events', pathMatch: 'full' },
    {path:'eventadmin',component:EventAdmin, canActivate: [AdminGuard]},
    {path:'bookingadmin',component:BookingAdmin, canActivate: [AdminGuard]},
    {path:'profile', component:Profile, canActivate: [AuthGuard]},
    {path:'about', component:About, canActivate: [AuthGuard]},
    { path: 'booking', component:Booking, canActivate: [AuthGuard]}

    ]
  },
  {path: 'registration',component:Registration},
    {path:'login',component:Login},
  {path:'footer',component:Footer}
//   {path:'admin',component}
];
