import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { Backendservice } from '../services/backendservice';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

export interface EventModel {
  eventId: number;
  eventName: string;
  description: string;
  location: string;
  eventDate: string;
  ticketPrice: number;
}

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './events.html',
  styleUrls: ['./events.css']
})
export class Events implements OnInit {

  events: any[] = [];
  loading = false;

  constructor(private bacService: Backendservice,private router: Router) {}

  ngOnInit(): void {
    this.getAllEvents();
  }

  getAllEvents(): void {
    this.loading = true;

    this.bacService.GetApis('Events/GetAllEvents')
      .subscribe({
        next: (res: any) => {
          debugger;
          console.table(res);
          this.events = res;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
  }

  bookEvent(eventId: number): void {
  this.router.navigate(['/eventbooking', eventId]);
}
}
